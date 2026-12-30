# Campus Desk 1.7.0 知识地图与说明书测试记录

基于 v1.6.0 的 1090491a98f0c7dec65153d63e6947d6eef0ebfb。使用 Linux、Node.js 24、Python 3.12、Playwright 和 Chromium 156 进行页面构建、交互测试和 PDF 输出。测试页面由回环地址提供，使用隔离的浏览器数据。截图采用高等数学演示数据。版本号为本次候选工程的标记。

## 验证结果

开发期间累计运行 24 个测试脚本，按脚本和初始视口宽度去重共 37 组，修正问题后的各组结果均为通过。涉及界面或导入逻辑的变更按相关场景复测。下表列出本次实际运行的范围。

| 场景 | 测试脚本与初始视口宽度 | 核对内容 |
| --- | --- | --- |
| 地图操作 | map170 × 390、1366 | 题库生成及重复整理，模板，切换视图，折叠，聚焦，编辑，前置防环，手动关联，搜索，导出，撤销重做，重开后练习。桌面另测拖动和快捷键 |
| 题库与安全 | branches170 × 390、1366 | 同名考点按学科隔离，旧手动关联，错题筛选，非法循环及文本转义，跳转考点趋势与 AI 入口 |
| 交互与布局 | touch170、layout170 × 390 | Chromium 触控输入测试平移、双指缩放与适应窗口。检查中英文界面 320、360、390、768、800、1024、1366 像素下的画布高度、控制栏与标签 |
| 升级 | upgrade170 × 390 | 在旧页面建图并保存，沿用数据库切换到新页面。比较节点、作答与题目，检查多行公式、前置关系与撤销编辑 |
| 使用说明书 | manual170 × 320、1366 | 学习中心查找、全书目录、搜索、空结果、跳转地图、查看帮助、下载内容一致性 |
| 按钮与导航 | labels160 × 320、360、768、800、1366，layout100、gesture160 × 390，usability61 × 390、1280 | 按键单行显示、导航、字号、手机手势和工具查找 |
| 题目与复习 | interaction160、import160、feedback151 × 390、1366，papers60、source120 × 390、1280，depth110 × 390，trust141 × 1280 | 试卷、导入、历史、选项正文、来源、评分、组卷与掌握度阈值 |
| 关联工具 | sprint130、sync140 × 390，assistant130、backup140、plan150、session150、vocab150 × 1280 | 冲刺计划、模拟 AI 响应、备份、模拟同步冲突、进度迁移与词汇 |

## 重点边界

- 导入 3000 项 Markdown，预览上限 50 项。文件导入和模拟粘贴事件分别验证，查找最后的 Topic 2999，整批撤销。3001 项被拒绝，原图保留。超长自动逐字填入文本框曾触发超时，新增大段粘贴处理后使用实际粘贴事件处理路径验证。
- 导出 PNG 检查文件头，SVG 解析 XML，Markdown 核对层级条目，JSON 重新导入核对新编号和内部前置引用。分别验证错层缩进、循环引用、取消和删除分支时原题与记录不丢失。
- 中文说明书由同一份 Markdown 生成。核对 14 章、学习中心 63 个入口名称。含截图的 PDF 共 16 页，封面 14 个章节链接，另有返回目录链接。逐页检查页脚留白与文本提取，网页版验证检索及返回目录。
- 脚本做了语法检查。应用构建文件与 campus-desk/index.html 字节相同，软件包、Tauri 配置和 Cargo 的版本号一致。
- 未在 Android 或 Windows 原生设备安装验收，未调用真实付费 AI 或第三方云盘。网络与跨设备相关回归使用模拟服务或本地样本。此记录不代表完整的原生发布测试。

## 复测

从仓库根目录执行以下命令。需准备 Python 的 Playwright、PyMuPDF、Chromium 和中文字体。首次构建需获取两项带校验的离线资源，详见 desktop/README.md。

```sh
node desktop/scripts/copy-web.mjs
python -m http.server 8270 --bind 127.0.0.1 --directory desktop/dist
```

在另一终端执行以下命令。使用本机 Chromium 时将路径改为对应位置。升级用例需提供 v1.6.0 原始构建。

```sh
export CHROMIUM_PATH=/usr/bin/chromium
export DESK_URL=http://127.0.0.1:8270/
python desktop/frontend/qa/test.py 390 < desktop/frontend/qa/map170
python desktop/frontend/qa/test.py 390 < desktop/frontend/qa/touch170
python desktop/frontend/qa/test.py 390 < desktop/frontend/qa/layout170
python desktop/frontend/qa/test.py 1366 < desktop/frontend/qa/branches170
python desktop/frontend/qa/test.py 320 < desktop/frontend/qa/manual170
DESK_BASE=/path/to/v1.6.0/index.html python desktop/frontend/qa/test.py 390 < desktop/frontend/qa/upgrade170
python desktop/scripts/handbook.py /tmp/campus-guide
```

要生成带截图的说明书，可在最后一行追加 `--screens` 和运行截图目录。使用截图包里的 after1366.png、initial390.png 与 after390.png。

也可在同一测试环境自行重建新版截图与图文说明书。演示题只在测试用浏览器的独立数据目录中创建。

```sh
export DESK_SHOTS=/tmp/campus-captures
mkdir -p "$DESK_SHOTS"
python desktop/frontend/qa/test.py 1366 < desktop/frontend/qa/gallery170
python desktop/frontend/qa/test.py 390 < desktop/frontend/qa/gallery170
python desktop/scripts/handbook.py /tmp/campus-guide --screens "$DESK_SHOTS"
```
