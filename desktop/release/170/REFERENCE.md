# Campus Desk 知识地图设计参考

基线为正式版 v1.6.0 与 PR #26 的共同提交 1090491a98f0c7dec65153d63e6947d6eef0ebfb。原版以缩进卡片逐个展示知识点，跨层关系主要靠文字辨认。重构时选取 12 款有公开资料的桌面、移动、在线和开源工具，围绕学生建图、复习、回到原题的流程比较。此表为官方资料调研，未逐一安装试用，未覆盖市场全部产品。

| 官方资料 | 参考的操作 | 在 Campus Desk 中的处理 |
| --- | --- | --- |
| [Xmind 用户指南](https://xmind.com/user-guide) | 分支布局、关系与键盘操作 | 导图、树状布局及 Tab、Enter、F2 操作 |
| [MindNode 用户指南](https://www.mindnode.com/user-guide) | 导图与大纲同步、专注、关联 | 共享节点数据，隐藏无关分支，前置知识可跳转 |
| [Miro 思维导图帮助](https://help.miro.com/hc/en-us/articles/360017730753-Mind-map) | 拖动主题调整归属 | 拖动改变上级，触控也可用表单选择上级 |
| [ProcessOn 思维导图](https://www.processon.com/mindmaps) | 多种结构图表达逻辑 | 选用左右分布和向右展开的树状结构 |
| [Coggle 帮助中心](https://coggle.help/) | 分支操作、快捷键、交叉连接和文件导入 | 引入分支操作和带方向的前置连线，保存前校验循环 |
| [Freeplane 文档](https://docs.freeplane.org/) | 过滤和键盘导航 | 按薄弱、错题、未学习或已掌握筛选，保留上下级上下文 |
| [MindMeister 功能介绍](https://www.mindmeister.com/pages/features/) | 多视图、聚焦 | 窄屏可用大纲按顺序浏览，也可聚焦单个分支 |
| [SimpleMind](https://simplemind.eu/) | 自动和自由布局 | 使用自动排列，拖放后重排，免去逐个定位 |
| [Mindomo](https://www.mindomo.com/) | 从结构化提纲切换到图形 | 课程大纲生成节点，已有层级可导回文本 |
| [Markmap](https://markmap.js.org/) | Markdown 转思维导图 | 接受缩进列表的子集，预览、追加并支持导出 |
| [EdrawMind](https://www.edrawmind.com/) | 将 PDF 等学习材料转成导图 | 使用原有资料中心、题库、可选 AI 整理流程 |
| [GitMind](https://gitmind.com/) | 文件与文本转导图 | 本地建图和需要预览的 AI 整理分开，先核对内容再入库 |

## 取舍与验证

- 一个节点保留原有编号、题目、公式和笔记。画布坐标由结构计算，切换视图后无需同步副本。拖动只改变上级，暂不支持自由摆放、实时多人协作或直接打开专有的 .xmind 文件。
- 层级与前置知识分开表示。实线展示结构，虚线箭头指明先学顺序，混合成环的改动会被拒绝。删除节点保留题目和作答。
- 生成的题库分支记住来源学科、章节与考点。练习从实际关联题开始，历史判分沿用原算法。手建同名节点允许跨学科匹配，可用明确的题目关联补充。
- 导入 Markdown 和地图 JSON 先预览，追加时重建节点间引用。导出的地图 JSON 不含原题文本及作答记录，跨设备迁移使用完整迁移包。地图编辑和整理题库可离线，AI 整理需在应用内单独配置。
