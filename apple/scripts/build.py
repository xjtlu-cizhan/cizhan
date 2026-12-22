"""Build development apps with Xcode SDKs and Rust."""

from pathlib import Path
import sys, os, plistlib, shutil, subprocess, platform, tempfile, time, zipfile

root = Path(__file__).resolve().parents[1]
build = root / "build"
bin = build / "bin"
product = build / "products"
icons = root.parent / "desktop/src-tauri/icons"
specs = [
    ("aarch64-apple-ios", "arm64", "ios", "17.0", "iphoneos"),
    ("aarch64-apple-ios-sim", "arm64", "ios-simulator", "17.0", "iphonesimulator"),
    ("aarch64-apple-darwin", "arm64", "macos", "14.0", "macosx"),
    ("x86_64-apple-darwin", "x86_64", "macos", "14.0", "macosx"),
]


def run(*args):
    subprocess.run(args, check=True)


def info(ios, sim=False):
    base = dict(
        CFBundleDevelopmentRegion="zh_CN",
        CFBundleDisplayName="Campus Desk",
        CFBundleName="Campus Desk",
        CFBundleIdentifier="com.cizhan.campusdesk",
        CFBundleExecutable="CampusDesk",
        CFBundleInfoDictionaryVersion="6.0",
        CFBundlePackageType="APPL",
        CFBundleShortVersionString="1.4.0",
        CFBundleVersion="14001",
        CFBundleLocalizations=["zh-Hans", "en"],
        NSCameraUsageDescription="拍摄题目、扫描试卷与设备配对码。Capture study material and pairing codes.",
        NSPhotoLibraryUsageDescription="从照片选择题图。Choose an image for your study library.",
        NSLocalNetworkUsageDescription="在你确认配对后，通过同一局域网传输题图、试卷与词本。Transfer study items between paired devices.",
    )
    if ios:
        orientations = [
            "UIInterfaceOrientationPortrait",
            "UIInterfaceOrientationLandscapeLeft",
            "UIInterfaceOrientationLandscapeRight",
        ]
        base.update(
            CFBundleSupportedPlatforms=["iPhoneSimulator" if sim else "iPhoneOS"],
            UIDeviceFamily=[1, 2],
            LSRequiresIPhoneOS=True,
            MinimumOSVersion="17.0",
            UIFileSharingEnabled=True,
            LSSupportsOpeningDocumentsInPlace=True,
            UILaunchScreen={},
            UIUserInterfaceStyle="Light",
            UISupportedInterfaceOrientations=orientations,
            CFBundleIcons={"CFBundlePrimaryIcon": {"CFBundleIconFiles": ["AppIcon60x60"]}},
        )
        base["CFBundleIcons~ipad"] = {
            "CFBundlePrimaryIcon": {
                "CFBundleIconFiles": ["AppIcon60x60", "AppIcon76x76", "AppIcon83.5x83.5"]
            }
        }
        base["UISupportedInterfaceOrientations~ipad"] = orientations + [
            "UIInterfaceOrientationPortraitUpsideDown"
        ]
    else:
        base.update(
            CFBundleSupportedPlatforms=["MacOSX"],
            LSMinimumSystemVersion="14.0",
            NSHighResolutionCapable=True,
            CFBundleIconFile="icon.icns",
            NSPrincipalClass="NSApplication",
            LSApplicationCategoryType="public.app-category.education",
            NSDownloadsFolderUsageDescription="保存你导出的学习资料。Save your exported study materials.",
        )
    return base


def archive(app, name):
    target = product / name
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=8) as z:
        for f in sorted(app.rglob("*")):
            if f.is_file():
                z.write(f, f.relative_to(app.parent.parent if name.endswith(".ipa") else app.parent))
    print("Packaged", target)


def package(label, ios, sim):
    path = build / label
    if path.exists():
        shutil.rmtree(path)
    app = path / ("Payload" if ios and not sim else "") / "Campus Desk.app"
    base = app if ios else app / "Contents"
    resources = base if ios else base / "Resources"
    executable = base / "CampusDesk" if ios else base / "MacOS/CampusDesk"
    resources.mkdir(parents=True)
    shutil.copytree(build / "site", resources / "site")
    (base / "Info.plist").write_bytes(plistlib.dumps(info(ios, sim)))
    if ios:
        for size in ("60x60@2x", "60x60@3x", "76x76@2x", "83.5x83.5@2x"):
            shutil.copyfile(
                icons / "ios" / ("AppIcon-" + size + ".png"), resources / ("AppIcon" + size + ".png")
            )
        shutil.copyfile(
            bin / (("x86_64-apple-ios" if "x86_64" in label else specs[1][0]) if sim else specs[0][0]),
            executable,
        )
    else:
        shutil.copyfile(icons / "icon.icns", resources / "icon.icns")
        executable.parent.mkdir()
        run("lipo", "-create", bin / specs[2][0], bin / specs[3][0], "-output", executable)
    for f in [app, *app.rglob("*")]:
        f.chmod(0o755 if f.is_dir() or f == executable else 0o644)
    if not ios or sim:
        run("codesign", "--force", "--sign", "-", app)
        run("codesign", "--verify", "--deep", "--strict", app)
    archive(app, "CampusDesk-1.4.0-" + label + (".ipa" if ios and not sim else ".zip"))


def disk_image():
    """Create a read-only disk image with a shortcut to the Applications folder."""
    image = product / "CampusDesk-1.4.0-macOS-Universal.dmg"
    with tempfile.TemporaryDirectory(dir=build) as staging:
        destination = Path(staging) / "Campus Desk.app"
        run("ditto", build / "macOS-Universal/Campus Desk.app", destination)
        run("codesign", "--verify", "--deep", "--strict", destination)
        (Path(staging) / "Applications").symlink_to("/Applications")
        for attempt in range(3):
            try:
                run(
                    "hdiutil",
                    "create",
                    "-ov",
                    "-volname",
                    "Campus Desk",
                    "-fs",
                    "HFS+",
                    "-format",
                    "UDZO",
                    "-srcfolder",
                    staging,
                    image,
                )
                break
            except subprocess.CalledProcessError:
                if attempt == 2:
                    raise
                time.sleep(3)
    run("hdiutil", "verify", image)


def main():
    os.chdir(root)
    product.mkdir(parents=True, exist_ok=True)
    bin.mkdir(parents=True, exist_ok=True)
    run(sys.executable, "scripts/prepare.py")
    run("cargo", "test", "--locked", "--manifest-path", "transport/Cargo.toml")
    intel = platform.machine() == "x86_64"
    targets = specs + (
        [("x86_64-apple-ios", "x86_64", "ios-simulator", "17.0", "iphonesimulator")] if intel else []
    )
    for target, arch, system, minimum, sdk in targets:
        run(
            "cargo",
            "build",
            "--release",
            "--locked",
            "--manifest-path",
            "transport/Cargo.toml",
            "--target",
            target,
        )
        static = root / "transport/target" / target / "release/libcampus_apple_transport.a"
        ios = system != "macos"
        triple = (
            arch
            + "-apple-"
            + ("ios" if ios else "macos")
            + minimum
            + ("-simulator" if system == "ios-simulator" else "")
        )
        sdkpath = subprocess.check_output(["xcrun", "--sdk", sdk, "--show-sdk-path"], text=True).strip()
        run(
            "xcrun",
            "--sdk",
            sdk,
            "clang",
            "-isysroot",
            sdkpath,
            "-target",
            triple,
            "-fobjc-arc",
            "-fblocks",
            "-Os",
            "-DCAMPUS_IOS=" + str(int(ios)),
            "Native/Campus.m",
            static,
            "-framework",
            "Foundation",
            "-framework",
            "WebKit",
            "-framework",
            "CoreGraphics",
            "-framework",
            "UserNotifications",
            "-framework",
            "UIKit" if ios else "AppKit",
            "-Wl,-dead_strip",
            "-Wl,-no_adhoc_codesign",
            "-o",
            bin / target,
        )
    package("iOS-Unsigned", True, False)
    package("iOS-Simulator-arm64", True, True)
    if intel:
        package("iOS-Simulator-x86_64", True, True)
    package("macOS-Universal", False, False)
    disk_image()


if __name__ == "__main__":
    main()
