# 工作台 · 电脑版和手机版

网页版 `campus-desk/index.html` 仍然是唯一的源文件。下面这些版本都是把它原样装进不同的「外壳」，改一处，处处生效。

## 选哪一种

| 方式 | 适合 | 优点 | 缺点 |
|---|---|---|---|
| **安装版 App（推荐）** | Windows / Mac / Linux / 安卓 | 约 8 MB，完全离线，数据存在 App 自己的目录，不会被清理浏览器误删 | 需要先在 GitHub 上构建一次安装包 |
| 免安装：双击 `打开工作台.bat` | Windows，马上就想用 | 什么都不用装，用系统自带的 Edge 打开成独立窗口 | 数据在本文件夹的 `data` 里，删文件夹就没了 |
| 直接用浏览器打开 `index.html` | 临时看看 | 最简单 | 数据在浏览器里，清理浏览器记录会丢失 |

不管用哪种，换设备或重装前都请在「设置 → 数据与备份 → 导出完整备份」，到新地方再导入。

## 获取安装包（不用自己装开发环境）

1. 打开 GitHub 仓库 → **Actions** → 左边选「桌面版与安卓版构建」→ **Run workflow**。
2. 等 15–25 分钟，进入这次运行的页面，最下面 **Artifacts** 里下载：
   - `campus-desk-windows`：里面的 `.exe` 双击安装，**不需要管理员权限**；
   - `campus-desk-android`：`campus-desk-android-arm64.apk`，传到手机上点开安装（需要允许「安装未知来源应用」）；
   - `campus-desk-macos`（`.dmg`）、`campus-desk-linux`（`.deb` / `.AppImage`）。
3. 想发正式版本：给仓库打一个 `v0.1.0` 这样的标签并推送，会自动生成一个草稿 Release，附带全部安装包。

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

## 已知限制（之后再补）

- **安卓上「导出」暂时可能无效**：网页的下载功能在安卓 WebView 里默认不生效。电脑版已经处理好（导出文件会存到「下载」文件夹）。安卓版要接上系统的「保存文件」功能，下一步做。
- 安卓 APK 默认用临时签名，方便测试。正式发布前要换成固定签名（见 `.github/workflows/apps.yml` 里的说明），否则以后的更新不能覆盖安装。
- AI 讲解、Obsidian 同步依赖的本地启动器不在仓库里，App 里这两项暂时不可用。
- iPhone：同一套代码可以构建 iOS 版，但需要 Mac + Xcode + 苹果开发者账号（每年 99 美元），暂未配置。
