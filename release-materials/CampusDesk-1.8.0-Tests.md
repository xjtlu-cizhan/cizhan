# Campus Desk v1.8.0 测试记录

本版从 v1.7.0 的 c0c3503 升级，包含 v1.7.1 修复分支全部改动。发布提交为 9e0c2d9c57779760c9edad0905b92b06aacb335a。

[双端构建 53074208743](https://github.com/xjtlu-cizhan/cizhan/actions/runs/53074208743) 已通过。平台为 Android ARM64（版本码 1008000）和 Windows x64。安装包校验值见 SHA256SUMS.txt。

## 核心场景

- 试卷编辑与合卷。测试了主归属、附加归属、混合归属、重启、撤销、追加、去重与原卷草稿保留。
- 接收进度。测试了同答案不同草稿、笔迹变化、取消、写入失败、保留两份、双向恢复、重启、截止时间与已交卷只读。
- 复习与判分。测试了回测改期、跨日重启、归档后再错、关联页阅读笔记与揭示答案两条路径。
- 知识地图。测试了同名节点、跨科和跨章节隔离、改名后的重复整理、历史手动关联、题目详情、缩放筛选、暂存与返回。
- 今日词组。测试了 3 个未来到期词、1 个到期词加 2 个计划内新词、空词本、无释义、完成状态、撤销和加练。
- 整理考点与失分补练。测试了本卷范围、批量补标与撤销、无换题时主动放宽范围、重做原题和返回原报告。
- PDF。测试了双栏跨页、重复题号、数量不符、图像缺失、无文字层、跳过与原件定位。纯文本与缺图使用对象断言。
- 数据兼容。使用演示副本测试 v1.7.0 同源升级和重复恢复，检查 ID、成员、分值、题序、笔记、题图、草稿和作答记录。另测了 v1.6.0 旧地图升级。

## 验证口径

在 Linux Chromium 156.0.8078.79 上运行 Playwright，Python 3.12.14，使用临时浏览器数据库。对照图是实际运行页面截屏。320 × 720、360 × 800、390 × 844、1366 × 768 和 1093 × 614 分别为 CSS 视口，最后一项模拟 1366 × 768 的 125% 可用空间。宽度测试包含 320、360、390、768、800、1024、1366 和中英文布局。日志文件名中的宽度是初始宽度。主要测试脚本位于 desktop/frontend/qa。合成样卷不代表所有 PDF 排版，缺图检测依赖切题时记录的图片数量或缺失内容证据。

执行方式见下方。在仓库根目录运行，按脚本所在分支选择脚本名。修复版断言使用 qa/regress171。全套旧脚本保留在项目中，本次实际运行的组别以清单为准。

~~~sh
node desktop/scripts/copy-web.mjs
python -m http.server 8270 -b 127.0.0.1 -d desktop/dist
# 在另一个终端中执行
export DESK_URL=http://127.0.0.1:8270/ CHROMIUM_PATH=/usr/bin/chromium
python -u desktop/frontend/qa/test.py 390 <desktop/frontend/qa/regress171
python -u desktop/frontend/qa/test.py 1366 <desktop/frontend/qa/journey180
python -u desktop/frontend/qa/test.py 1366 <desktop/frontend/qa/upgrade180
~~~

## 待实测与风险

- Android 真机待实测。需要在升级副本上检查覆盖安装、相机拒权、系统返回、旋转、后台恢复、杀进程、文件选择和分享。
- Windows 安装版待实测。需要检查实际 125% 缩放、键盘与窄窗、默认保存路径、关闭重开和覆盖安装。安装程序结构与 Actions 成功不能证明安装或 SmartScreen 结果。
- 两台实机互传、无网络离线运行、真实磁盘耗尽和断电恢复待实测。隔离存储、模拟写入失败和文件导出不代表物理设备行为。没有连接真实模型或用真实题库进行破坏性试验。
- 5 名同学的试用尚未执行。未联系外部人员。待按附件五项任务记录独立完成数、耗时、首次误点与退回次数，目标每项至少 4/5，草稿丢失、误判、归档误提醒均为 0。
- 历史重复地图节点不会自动合并。标签变更针对同一题目 ID，全库与其他引用该题的试卷可以看到同一题目的考点。补标撤销为本次会话最近一次操作。没有题目 ID 的旧附件或缺失原件需要单独核对。

## 实际运行清单

1.8.0 最终提交共通过 49 组脚本与初始视口组合，含 3 组补充脚本。附件提供实际页面截图选集。对照图和 1.7.1 测试单列，不重复计入。

| 初始视口宽度 | 通过的脚本 |
| --- | --- |
| 320 | labels160、manual170 |
| 360 | labels160 |
| 390 | batch81、branches170、continuity、depth110、feedback151、gesture160、import160、interaction160、journey180、layout100、layout170、legacy、map170、papers60、regress171、restore100、sets52、source120、sprint130、sync140、touch170、usability61 |
| 768 | labels160 |
| 800 | labels160 |
| 1280 | assistant130、backup140、papers60、plan150、report150、session150、sets52、source120、trust141、usability61、vocab150 |
| 1366 | branches170、feedback151、import160、interaction160、journey180、labels160、manual170、map170、regress171、scope、upgrade180 |
