# Campus Desk 1.0.0 升级记录

2026-12-18 从 master 的 bddcc77fcac66834624fbae6984060cb9f639576 建立 codex/campus-desk-v1。检查了发布记录、标签、应用标识和 apps.yml。保留 v0.9.0，PR 仅构建，独立创建草稿。

1. 基线与备份。保留 Git 基线，另存源码归档和基线 npm run web 的输出。先运行 qa/upgrade100 在相同源重新打开旧数据，验证题图、题组答案、作答、设置、词条、成绩。可用 DESK_URL 和 DESK_BASE 指向受测网页和旧版构建文件。
2. 复用 desktop/frontend 的单文件构建、IndexedDB、同步、题库、手写、Temml、PDF.js、OCR、FSRS、专注分段、成绩和 API 接入。沿用 Tauri 标识、签名、原生通知和文件桥接。
3. 改进今日、导航、试卷关系、恢复位置、评分、录入核对、错题间隔。补充学习计划、时长并集、成绩口径、AI 历史、搜索、帮助与回归。由 npm run web 构建后同步到 campus-desk/index.html。根目录词斩仅作为词典输入。
