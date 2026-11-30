# 词斩 · 电脑版和手机版 App

网页版（仓库根目录的 `index.html`）仍然是唯一的源文件。这个文件夹只是把它原样装进 App 外壳（Tauri），改网页，App 下次构建就跟着更新。

结构和 `desktop/`（工作台 App）完全一样；`src-tauri/src/lib.rs` 和 `src-tauri/src/mobile-bridge.js` 是从 `desktop/` 复制过来的，**改了一边请同步另一边**。

## 获取安装包

1. GitHub 仓库 → **Actions** → 「桌面版与安卓版构建」→ **Run workflow**。
2. 等它跑完，在这次运行页面最下面的 **Artifacts** 里下载：
   - `cizhan-windows`：`.exe` 双击安装，不需要管理员权限；
   - `cizhan-android`：`cizhan-android-arm64.apk`，传到手机上安装（需要允许「安装未知来源应用」）；
   - `cizhan-macos`（`.dmg`）、`cizhan-linux`（`.deb`）。
3. 推送 `v0.1.0` 这样的标签会自动生成草稿 Release，工作台和词斩的安装包都在里面。

安卓签名和工作台共用同一套仓库 Secrets（`ANDROID_KEYSTORE_BASE64` / `ANDROID_KEYSTORE_PASSWORD` / `ANDROID_KEY_ALIAS`）。没配置时用临时签名，只适合测试：正式发布前一定要配好，否则以后的更新装不上（要先卸载，学习进度会丢）。

## App 和网页版的区别

- 数据存在 App 自己的目录里，不会因为清理浏览器被删掉。网页版和 App 的数据互不相通，换过去请先在网页版「设置 → 导出备份」，再到 App 里「恢复备份」。
- 导出（备份、CSV）：电脑版存到「下载」文件夹；安卓版弹出系统「保存到…」界面。
- 导入：安卓上会打开系统文件选择器，`.json` 备份、PDF/TXT/CSV 单词表都能选。
- 离线词库、例句库、雅思词库都在 App 里，不联网也能学；联网时「一键联网补全」和发音才可用。
- App 里不启用网页版的离线缓存（Service Worker），也不需要。

## 自己构建（可选）

需要 Node.js 和 Rust（`rustup`）。

```
cd desktop-cizhan
npm install
npm run dev      # 开发模式，打开窗口
npm run build    # 生成安装包，在 src-tauri/target/release/bundle/
```

安卓还需要 Android Studio（SDK + NDK）和 Java 17：`npx tauri android init`，然后 `npx tauri android build --apk`。

换图标：替换 `app-icon.png`（1024×1024），运行 `npm run icon`。

## 还没验证的

- Linux 版已在电脑上构建并打开过；Windows、安卓版只能在 GitHub Actions 上构建，**还没在真机上试过**。第一次装上请试一遍：学几个词后关掉重开（进度还在）、导出备份、恢复备份、导入单词表、发音。
