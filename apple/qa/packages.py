"""Check the distribution archives independently of the build toolchain."""

from pathlib import Path
import argparse, hashlib, plistlib, struct, zipfile

build = Path(__file__).resolve().parents[1] / "build"


def slices(data):
    if data[:4] != bytes.fromhex("cafebabe"):
        yield data
        return
    (count,) = struct.unpack_from(">I", data, 4)
    for index in range(count):
        cpu, _, start, size, _ = struct.unpack_from(">5I", data, 8 + index * 20)
        assert struct.unpack_from("<I", data, start + 4)[0] == cpu
        yield data[start : start + size]


def adhoc(data, start, plist, resources):
    # Validate each code page and the sealed Info.plist and CodeResources.
    blob = data[start:]
    magic, _, count = struct.unpack_from(">3I", blob)
    assert magic == 0xFADE0CC0
    slots = dict(struct.unpack_from(">2I", blob, 12 + 8 * i) for i in range(count))
    cd = blob[slots[0] :]
    magic, _, _, flags, h, ident, special, n, limit, size, kind, _, shift = struct.unpack_from(
        ">9I4B", cd
    )
    assert magic == 0xFADE0C02 and flags & 2 and cd[ident:].split(b"\0")[0] == b"com.cizhan.campusdesk"
    assert special >= 3 and limit == start and (size, kind) == (32, 2)
    page = 1 << shift
    assert n == (limit + page - 1) // page

    def check(i, content):
        assert cd[h + i * size : h + (i + 1) * size] == hashlib.sha256(content).digest()

    for i in range(n):
        check(i, data[i * page : min(limit, (i + 1) * page)])
    check(-1, plist)
    check(-3, resources)
    return n


def verify(path):
    mac = "macOS" in path.name
    sim = "Simulator" in path.name
    base = ("" if mac or sim else "Payload/") + "Campus Desk.app/" + ("Contents/" if mac else "")
    with zipfile.ZipFile(path) as z:
        assert z.testzip() is None and len(z.namelist()) == len(set(z.namelist()))
        assert all(k.startswith(base) and ".." not in Path(k).parts for k in z.namelist())
        plist = z.read(base + "Info.plist")
        info = plistlib.loads(plist)
        assert (
            info["CFBundleIdentifier"] == "com.cizhan.campusdesk"
            and info["CFBundleShortVersionString"] == "1.4.0"
        )
        assert info["CFBundleSupportedPlatforms"] == [
            "MacOSX" if mac else "iPhoneSimulator" if sim else "iPhoneOS"
        ]
        if mac:
            assert info["LSMinimumSystemVersion"] == "14.0"
        else:
            assert info["UIDeviceFamily"] == [1, 2] and info["MinimumOSVersion"] == "17.0"
        executable = base + ("MacOS/" if mac else "") + info["CFBundleExecutable"]
        assert z.getinfo(executable).external_attr >> 16 & 0o111
        for name in ("index.html", "today.html"):
            source = (build / "site" / name).read_bytes()
            assert z.read(base + ("Resources/" if mac else "") + "site/" + name) == source
        sig = base + "_CodeSignature/CodeResources"
        if mac or sim:
            resources = z.read(sig)
            files = plistlib.loads(resources)["files2"]
            for key, record in files.items():
                if "hash2" in record:
                    assert hashlib.sha256(z.read(base + key)).digest() == record["hash2"]
            assert ("Resources/" if mac else "") + "site/index.html" in files
        else:
            assert sig not in z.namelist() and base + "embedded.mobileprovision" not in z.namelist()
        found = []
        for part in slices(z.read(executable)):
            magic, cpu, _, ft, ncmd, _, flags = struct.unpack_from("<7I", part)
            assert (magic, ft) == (0xFEEDFACF, 2) and flags & 0x200000
            arch = {0x100000C: "arm64", 0x1000007: "x86_64"}[cpu]
            found.append(arch)
            pos = 32
            version = entry = pages = 0
            deps = []
            for _ in range(ncmd):
                cmd, size = struct.unpack_from("<II", part, pos)
                if cmd == 0x32:
                    platform, version = struct.unpack_from("<II", part, pos + 8)
                    assert platform == (1 if mac else 7 if sim else 2)
                if cmd == 0x80000028:
                    entry = struct.unpack_from("<Q", part, pos + 8)[0]
                if cmd == 0x1D:
                    assert mac or sim
                    pages = adhoc(part, struct.unpack_from("<I", part, pos + 8)[0], plist, resources)
                if cmd == 12:
                    deps.append(part[pos + 24 : pos + size].split(b"\0")[0].decode())
                pos += size
            assert version == ((14 if mac else 17) << 16) and entry and bool(pages) == (mac or sim)
            assert all(
                any("/" + framework + ".framework/" in dep for dep in deps)
                for framework in [
                    "AppKit" if mac else "UIKit",
                    "WebKit",
                    "Foundation",
                    "UserNotifications",
                ]
            )
            print("PASS", path.name, arch, "platform", platform, "ad-hoc pages", pages)
        assert sorted(found) == (
            ["arm64", "x86_64"] if mac else ["x86_64" if "x86_64" in path.name else "arm64"]
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("directory", type=Path, nargs="?", default=build / "products")
    paths = list(parser.parse_args().directory.glob("CampusDesk-1.4.0-*"))
    for label in ["macOS-Universal.zip", "iOS-Unsigned.ipa", "iOS-Simulator-arm64.zip"]:
        assert any(p.name.endswith(label) for p in paths), label
    for path in paths:
        if path.suffix in (".zip", ".ipa") and any(k in path.name for k in ["macOS-", "iOS-"]):
            verify(path)
