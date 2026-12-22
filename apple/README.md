# Campus Desk 1.4.0 苹果版

iPhone 和 iPad 支持 iOS / iPadOS 17 及以上版本。Mac 支持 macOS 14 及以上版本，通用应用同时包含 Apple 芯片和 Intel 代码。数据默认保存在当前设备，第一次使用时可以在原设备导出备份，再到苹果设备的「备份与恢复」中导入。换应用标识、重装或清除数据前请先另外保存备份。

## iPhone / iPad 真机安装

推荐使用交付文件 `CampusDesk-1.4.0-Xcode.zip`。工程包含 ARM64 静态库和离线资源，使用时无需安装 Rust。

1. 在 Mac 上解压整个文件夹，用 Xcode 16 或更新版本打开 `CampusDesk-iOS/CampusDesk.xcodeproj`。请使用支持目标设备系统版本的 Xcode。
2. 在 Xcode 设置的 Accounts 中登录自己的 Apple 账号。选中 CampusDesk 目标，在 Signing & Capabilities 中启用 Automatically manage signing，选择自己的 Team。个人测试可以选择 Personal Team。
3. 将 Bundle Identifier 改为自己可以注册的唯一标识，如 `com.yourname.campusdesk`。升级时沿用相同的标识和签名团队。
4. 连接并信任手机或平板。按系统提示在「设置 → 隐私与安全性」开启开发者模式。把运行目标设为该设备，点 Run。个人团队的测试签名有有效期，到期后需通过 Xcode 重新安装。
5. 在应用内尝试创建任务，退出再打开。需要相机、局域网或通知时，按系统提示授权。导出文件位于「文件 → 浏览 → 在我的 iPhone / iPad 上 → Campus Desk」。

`CampusDesk-1.4.0-iOS-Unsigned.ipa` 供已有开发者签名环境的团队使用。它没有嵌入个人证书或描述文件，不能直接点开安装。团队分发须按 Apple 的要求完成签名、授权或 App Store Connect 审核。请只在自己控制的设备上管理账号和私钥。

## Mac 与模拟器

- 打开 `CampusDesk-1.4.0-macOS-Universal.dmg`，将 Campus Desk 拖到 Applications（应用程序）快捷方式，完成后推出磁盘映像。也可解压 `CampusDesk-1.4.0-macOS-Universal.zip`，将 `Campus Desk.app` 放入「应用程序」。两种格式包含同一款应用。此开发包使用本地临时签名，未做 Developer ID 签名和 Apple 公证，Gatekeeper 可能阻止打开。可在自己的 Mac 上从下方源码构建。不建议关闭系统安全保护。
- iOS 模拟器包仅供 Xcode Simulator。Apple 芯片 Mac 选 `arm64`，Intel Mac 选 `x86_64`。在 Simulator 里启动 iOS 17 或更新的设备，把解压得到的 `Campus Desk.app` 拖入模拟器。模拟器无法完整验证后置相机、真实网络环境或锁屏通知。
- Mac 在导出时选择保存位置。支持 ⌘Z、系统剪贴板快捷键和「今日学习」浮窗。手机和平板在应用内查看今日学习，暂未提供主屏 WidgetKit 组件。

## 从源码构建

在 Mac 上安装 Xcode、iOS 模拟器运行时、Python 3 和稳定版 Rust。在仓库根目录执行以下命令。

```bash
rustup target add aarch64-apple-ios aarch64-apple-ios-sim aarch64-apple-darwin x86_64-apple-darwin
if [ "$(uname -m)" = "x86_64" ]; then rustup target add x86_64-apple-ios; fi
python3 apple/scripts/build.py
python3 apple/scripts/project.py
python3 apple/qa/packages.py
```

安装包和便携 Xcode 工程位于 `apple/build/products/`。Intel 构建机还会生成 Intel 模拟器包。运行 `bash apple/qa/native.sh` 可在 Mac 和本地 iOS 模拟器上验证启动，并在独立的测试应用中检查原生消息桥、IndexedDB、HTTPS 限制和 iOS 文件导出，此脚本会启动和关闭模拟器，并保存当前桌面及模拟器截图，请在干净的测试账户运行。GitHub Actions 工作流为 `Campus Desk Apple`，只读访问仓库，保存构建产物，不发布或修改 Release。

## 验证与实现

```bash
python3 apple/scripts/prepare.py
python3 -m pip install playwright pymupdf
python3 -m playwright install webkit
SHOTS=apple/build/screens python3 apple/qa/run.py
cargo test --locked --manifest-path apple/transport/Cargo.toml
```

- 基线为 v1.4.0 的 `04c24c55`。由 `scripts/prepare.py` 读取 `campus-desk/index.html` 和桌面端共享源码构建 WebKit 离线资源。关键替换均有检查，升级共享模块后需复测。
- `Native/Campus.m` 用 UIKit / AppKit 承载 WKWebView。原生桥只接受应用内指定本机页面的主框架消息。AI 和 WebDAV 仅走 HTTPS，跨主机重定向不会转发请求。局域网互传沿用原版 Rust 配对、同意和会话校验逻辑，传输时请让双方应用保持前台。
- PDF 和备份数据以字节形式写入 IndexedDB。应用内的离线 OCR、组卷、题库、复习和双语界面沿用 1.4.0。通知需系统授权，倒计时恢复按时间戳计算。
- Playwright 使用真实 WebKit 渲染离线文件，在桥接测试中模拟原生调用。独立验证内容包括本地持久化、PDF 来源、手写、OCR、AI 模拟响应、组卷、冲突处理和加密备份。真实设备的权限、锁屏和跨设备传输仍需现场验证。
