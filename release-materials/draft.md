## Campus Desk v1.6.0

今日可直接续答、复习到期错题或开始今日词组。点击试卷主体继续练习，点「练习方式」选择模拟考试或原卷书写，点「⋯」整理、导出或分享。

- 操作按钮文字保持单行。窄屏按整颗按钮换排，特大字体下也能看清主要操作。
- 默认逐题作答。收藏、答题卡与前后翻题都在答题页。单选自动切题默认关闭，可以开启和撤销。
- 日常练习可以打开解析。提前查看答案后答对的题目需自评。多选核对保留全部选项，标明漏选项。模考仍在确认开始后计时，暂离时继续计时。
- 统一「＋」录入，按所在页面选择保存去向。错题和单词均可撤销最近一次评价。

### 安装与验证

|系统|文件|
|---|---|
|Android ARM64|CampusDesk-1.6.0-android-arm64.apk|
|Windows x64 安装版|CampusDesk-1.6.0-windows-x64-setup.exe|
|Windows x64 便携版|CampusDesk-1.6.0-Windows-x64-Portable.zip|

升级前建议导出含附件的完整迁移包。Windows 需要 WebView2。便携版和安装版共用当前用户的学习库，请勿同时运行。Windows 更新包有 Tauri 更新签名，未加 Authenticode 系统签名。

源码和工程见 Source.zip 与 Project.zip。两个 Screenshots.pdf 提供新旧路径对照。请结合 CHECKLIST.md、TEST-REPORT.md、Evidence.zip 和 SHA256SUMS.txt 核验。未开展学生真人试用。

[PR #26](https://github.com/xjtlu-cizhan/cizhan/pull/26) · [候选提交](https://github.com/xjtlu-cizhan/cizhan/commit/1090491a98f0c7dec65153d63e6947d6eef0ebfb)

Android 测试中两台刚初始化的模拟器曾因系统字体服务退出而返回桌面。后续对照测试及适用范围见 TEST-REPORT.md。
