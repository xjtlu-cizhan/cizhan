"""Export a self-contained iOS project. The generated folder only needs Xcode."""

from pathlib import Path
import json, shutil, plistlib, zipfile
from build import info, build, root, icons, product


def create():
    base = build / "CampusDesk-iOS"
    if base.exists():
        shutil.rmtree(base)
    proj = base / "CampusDesk.xcodeproj"
    proj.mkdir(parents=True)
    shutil.copy2(root / "Native/Campus.m", base)
    shutil.copytree(build / "site", base / "site")
    for target, location in [
        ("aarch64-apple-ios", "iphoneos"),
        ("aarch64-apple-ios-sim", "iphonesimulator"),
    ]:
        lib = root / "transport/target" / target / "release/libcampus_apple_transport.a"
        (base / location).mkdir()
        shutil.copyfile(lib, base / location / lib.name)
    plist = info(True)
    for key in (
        "CFBundleSupportedPlatforms",
        "UIDeviceFamily",
        "MinimumOSVersion",
        "CFBundleIcons",
        "CFBundleIcons~ipad",
    ):
        del plist[key]
    plist.update(
        CFBundleIdentifier="$(PRODUCT_BUNDLE_IDENTIFIER)", CFBundleExecutable="$(EXECUTABLE_NAME)"
    )
    (base / "Info.plist").write_bytes(plistlib.dumps(plist))
    catalog = base / "Assets.xcassets"
    icon = catalog / "AppIcon.appiconset"
    icon.mkdir(parents=True)
    meta = {"info": {"author": "xcode", "version": 1}}
    (catalog / "Contents.json").write_text(json.dumps(meta))
    shutil.copyfile(icons / "ios/AppIcon-512@2x.png", icon / "Icon.png")
    meta["images"] = [dict(filename="Icon.png", idiom="universal", platform="ios", size="1024x1024")]
    (icon / "Contents.json").write_text(json.dumps(meta))
    shutil.copyfile(root / "Native/project.pbxproj", proj / "project.pbxproj")
    (base / "README.txt").write_text(
        "Campus Desk 1.4.0 · iOS / iPadOS 17+\n\n"
        "完整解压后，用 Mac 上的 Xcode 16 或更新版本打开 CampusDesk.xcodeproj。\n"
        "选择 CampusDesk 靶标，在 Signing & Capabilities 中勾选自动签名，选择自己的 Team。\n"
        "将 Bundle Identifier 改为个人唯一标识，例如 com.yourname.campusdesk。\n"
        "连接手机或平板，选择该设备，点 Run。按系统提示启用开发者模式。\n"
        "本工程内含离线页面、图标及 ARM64 真机和模拟器所需的 Rust 静态库，无需安装 Rust。\n"
        "更改应用标识会创建独立数据空间。升级前请先备份，并保持标识一致。\n"
        "源代码和构建脚本位于完整源码包的 apple 目录。\n"
    )
    product.mkdir(exist_ok=True)
    target = product / "CampusDesk-1.4.0-Xcode.zip"
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=8) as out:
        for f in sorted(base.rglob("*")):
            if f.is_file():
                out.write(f, f.relative_to(build))
    print("Packaged", target)


if __name__ == "__main__":
    create()
