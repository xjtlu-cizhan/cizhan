# 工作台 · 电脑版和手机版

网页版 `campus-desk/index.html` 仍然是唯一的源文件。下面这些版本都是把它原样装进不同的「外壳」，改一处，处处生效。

## 选哪一种

| 方式 | 适合 | 优点 | 缺点 |
|---|---|---|---|
| **安装版 App（推荐）** | Windows / Linux / 安卓 | 约 8 MB，完全离线，数据存在 App 自己的目录，不会被清理浏览器误删 | 需要先在 GitHub 上构建一次安装包 |
| 免安装：双击 `打开工作台.bat` | Windows，马上就想用 | 什么都不用装，用系统自带的 Edge 打开成独立窗口 | 数据在本文件夹的 `data` 里，删文件夹就没了 |
| 直接用浏览器打开 `index.html` | 临时看看 | 最简单 | 数据在浏览器里，清理浏览器记录会丢失 |

不管用哪种，换设备或重装前都请在「设置 → 数据与备份 → 导出完整备份」，到新地方再导入。

## 获取安装包（不用自己装开发环境）

1. 打开 GitHub 仓库 → **Actions** → 左边选「桌面版与安卓版构建」→ **Run workflow**。
2. 等 15–25 分钟，进入这次运行的页面，最下面 **Artifacts** 里下载：
   - `campus-desk-windows`：里面的 `.exe` 双击安装，**不需要管理员权限**；
   - `campus-desk-android`：`campus-desk-android-arm64.apk`，传到手机上点开安装（需要允许「安装未知来源应用」）；
   - `campus-desk-linux`（`.deb` / `.AppImage`）。
3. 想发正式版本：先把版本号改好（`desktop/src-tauri/tauri.conf.json`、`desktop/package.json`、`desktop/src-tauri/Cargo.toml` 里的 `version`），合并到 master 后推送标签：
   ```
   git tag v0.3.0 && git push origin v0.3.0
   ```
   全部构建完后会自动生成一个草稿 Release（附带工作台和词斩的全部安装包 + SHA256SUMS.txt），到 GitHub → Releases 检查后点 Publish。

Windows 10 / 11 都自带 WebView2，安装包里也带了它的安装器，不需要另外下载。

## 在自己电脑上构建（可选）

需要 Node.js 和 Rust（`rustup`）。

```
cd desktop
npm install
npm run dev      # 开发模式，打开窗口
npm run build    # 生成安装包，在 src-tauri/target/release/bundle/
```

安卓还需要 Android Studio（SDK + NDK）和 Java 17，然后运行 `npx tauri android init`、`npx tauri android build --apk`。

## 已知情况

- **导出**：电脑版存到「下载」文件夹；安卓版弹出系统的「保存到…」界面。已在真机（小米，安卓）上测过。
- **导入**：安卓上打开系统文件选择器，`.json` 备份、`.ics`、表格、PDF、图片都能选。已在真机上测过。
- **系统通知**：番茄钟和截止提醒在电脑和安卓上都走系统通知；安卓 13 及以上第一次会询问是否允许。已在真机上测过。
- **同步和 AI**：都通过 App 内置的网络请求（不受浏览器跨域限制），所以要在 App 里用；网页版会提示。还没用真实的坚果云账号和 AI 密钥测过。
- **安卓签名**：用仓库 Secrets 里的固定签名，新版本可以直接覆盖安装、保留数据。签名文件请妥善保管，丢了以后的更新就无法覆盖安装。
- **打印**：安卓 WebView 不支持打印，请到电脑版或浏览器里打印 / 另存为 PDF。
- **Obsidian 同步**：依赖的本地启动器不在仓库里，暂时不可用。
- **Mac / iPhone**：同一套代码可以构建，但目前没配置（Mac 版需要在构建配置里加回；iPhone 需要 Mac + Xcode + 苹果开发者账号）。
