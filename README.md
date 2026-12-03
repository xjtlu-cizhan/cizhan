# 词斩 & 工作台

两个本地优先、可以离线使用的学习工具，都是单个 HTML 文件，可以直接用浏览器打开，也可以装成电脑 / 安卓 App。

| | 是什么 | 网页源文件 | App 外壳 |
|---|---|---|---|
| **工作台 Campus Desk** | 待办与日程、课程表、学习计时（番茄钟）、刷题、错题本、背单词、成绩、AI 讲题、多设备同步 | `campus-desk/index.html` | `desktop/` |
| **词斩 CiZhan** | 背单词：词书、FSRS 智能复习、测验、拼写、打卡 | `index.html`（仓库根目录） | `desktop-cizhan/` |

## 下载

最新安装包在 **[Releases](../../releases)**：安卓 `.apk`、Windows `-setup.exe`、Linux `.deb` / `.AppImage`。

## 直接用网页版

- 双击 `index.html`（词斩）或 `campus-desk/index.html`（工作台），用浏览器打开即可。
- Windows 上双击 `打开工作台.bat`，用自带的 Edge 打开成独立窗口，数据存在旁边的 `data` 文件夹。
- 局域网给手机用：运行 `start-server.bat`（或 `python server.py`），手机浏览器打开电脑显示的地址。

网页版的数据在浏览器里，清理浏览器记录会丢失；换设备前请在设置里导出备份。同步、AI 这类联网功能需要用 App。

## 目录

```
index.html               词斩（网页版，单文件）
campus-desk/index.html   工作台（网页版，单文件）
campus-desk/IMPORT-FORMATS.md   工作台支持的导入格式说明
desktop/                 工作台 App（Tauri：Windows / Linux / 安卓），说明见 desktop/README.md
desktop-cizhan/          词斩 App（同上），说明见 desktop-cizhan/README.md
.github/workflows/apps.yml   自动构建和发布安装包
sw.js / server.py / start-server.bat / 打开工作台.bat   网页版离线缓存和本地启动
```

## 怎么改、怎么发版

1. **改功能**：直接改对应的 `index.html`。工作台的新功能一般以文件末尾追加一个 `<script>` 块的方式加入（参考文件末尾已有的几个功能块），不要大段改动前面的代码。
2. **提交**：新建分支 → 提交 → 开 Pull Request。PR 会自动构建 Windows / Linux / 安卓安装包，检查能否编译，安装包可以在这次运行的 Artifacts 里下载试用。
3. **合并**到 `master`。
4. **发版**：用 `node scripts/bump-version.mjs campus-desk 0.3.0`（或 `cizhan` / `both`）改好 App 版本号，再推送标签（例如 `git tag v0.3.0 && git push origin v0.3.0`），自动生成包含全部安装包和自动更新清单的草稿 Release，检查后点 Publish；发布后已安装的 App 会收到更新提示。详见 `desktop/README.md`（含自动更新签名密钥的一次性设置）。

安卓签名用仓库 Secrets（`ANDROID_KEYSTORE_*`）里的固定签名，保证新版本能覆盖安装、保留用户数据。签名密钥只放在仓库 Secrets 里，想换成自己的密钥见 `desktop/README.md` 的「签名密钥在哪、怎么换成自己的」。
