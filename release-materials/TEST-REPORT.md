# Campus Desk v1.4.0　测试与交付报告

**状态**　候选版，等待确认。五个阶段的 PR 均已提交，尚未合并。没有创建 v1.4.0 标签或公开新版。GitHub 草稿编号为 490197761。

**结论**　5 次阶段构建成功，最终提交 53/53 组 Chromium 回归通过。Windows 覆盖安装和便携版启动成功。Android 11 兼容引导和 Android 15 全新安装通过。Android 14 首轮覆盖安装后启动异常，使用同一包独立复测通过。尚未完成全部原生端验收，详细边界见下文。检查清单按整条需求勾选，部分验证单独列出。

## 版本与阶段

v1.0.0 标签和 [PR #16](https://github.com/xjtlu-cizhan/cizhan/pull/16) 均指向 `8ba60e3bc165103d51365cad100ed35f8a3e9136`。master 是 `bddcc77fcac66834624fbae6984060cb9f639576`，对比发布标签，主线独有提交 0 个，发布线独有 3 个。已检查旧版报告、清单与自动发布条件。开发从发布标签开始，后续各阶段以前一行的提交为基线。根词典、desktop-cizhan 和共享构建工作流未变动。

| 版本与 PR | 提交和构建 | 实现 | 实测和后续验证 |
|---|---|---|---|
| [1.0.1 · #17](https://github.com/xjtlu-cizhan/cizhan/pull/17) | [`7a1fadf89c6f63ce0f80f699e6a9802655818b1d`](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50647571337) | 备份轮换、校验与恢复、升级前保护、旧 WebView 引导 | 离线 OCR、损坏包拒绝、回滚和去重。真机权限、通知及低内存中断待测。 |
| [1.1.0 · #18](https://github.com/xjtlu-cizhan/cizhan/pull/18) | [`546663218aae385c5dcd4d070779c1f46fef10e3`](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50648171654) | 智能组卷、复习依据、地图、词汇精练与导航 | 22 题 100 分、难度 7/11/4、缺口、循环依赖、手动改期、五类练习和拼写。需继续复核跨日真机表现及语音包。 |
| [1.2.0 · #19](https://github.com/xjtlu-cizhan/cizhan/pull/19) | [`31d1f860543815bee69c7b1bd6f2ffe38e955dbf`](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50648684352) | 原卷作答、判卷、资料来源、阅读联动 | PDF 套索、擦除撤销、四向旋转、重开、收词和页码。需补多指、实体笔和损坏办公文档。 |
| [1.3.0 · #20](https://github.com/xjtlu-cizhan/cizhan/pull/20) | [`d1757d4256bbbc0ca7af223564159628b358a92e`](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50649039473) | 冲刺重排、限定引文、发出前预览与人工复核 | 保留锁定与完成项、范围越界拒绝和确认入库。使用隔离模型响应。最终联测发现手动评分异常，已在 #21 修复。 |
| [1.4.0 · #21](https://github.com/xjtlu-cizhan/cizhan/pull/21) | [`04c24c55db7d0c1e8c11b8285c3688e0df01fd66`](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50705474624) | 双向配对与续传、WebDAV 三方合并和加密附件 | 二维码像素、过期、撤销、第二块续传、加密恢复、离线冲突。跨实体设备、外部云供应商和大附件弱网仍需复核。 |

最终版包含 1.4.0 初次提交 db87a8c、AI 评分修订 839f217 和布局修订 04c24c5。AI 手工评分弹窗被同名提示词变量遮蔽，现已改名并加入确认、修改分数、保存与取消回归。二维码编解码仅在首次使用时加载。修复了侧栏模块可见性未生效以及隐藏任务后设置入口不可用的问题，校验了两个宽度的排序、隐藏、重开和恢复。前四个阶段记录构建与阶段验证，以下跨版本回归和交付安装包均针对最终修订，早期失败另有说明。

## 编译、来源和签名

- [最终构建](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50705474624) 的 Campus Desk 和独立应用 Windows、Android、Linux 作业均成功，发布作业跳过。交付文件取自 Campus Desk 工件，下载后按 GitHub 提供的 SHA-256 校验，再按平台核验签名和版本。
- 源码 ZIP 包含 Campus Desk 前端、生成页、Tauri 工程、移动端生成脚本、测试、构建工作流及所需共享输入。独立 CiZhan 桌面工程、缓存、签名凭据与依赖安装目录不在包中。解压后在 desktop 中运行 npm ci 和 npm run web，复用校验过的离线资源缓存。浏览器入口和原生打包入口分别与原工程逐字节一致。构建安卓和 Windows 发行包还需要对应平台工具链及原签名凭据。
- Android 包名 com.cizhan.campusdesk，ARM64，最低 API 24，版本码由 1000000 升至 1004000。apksig 的 v2、v3 均通过。两版证书 SHA-256 同为 `7be3f0b063f84420e6b786aa04fa4e858e8daac29d99601163852636c9011ea5`。系统版本和 WebView 版本是两项独立要求，WebView 低于 105 需先更新。
- EXE 是 NSIS 引导程序，文件版本 1.4.0.0，主程序为 x64。Tauri Ed25519 更新签名和签名附注验证成功。安装程序、便携程序无 Authenticode 签名，Windows 可能提示未知发布者。便携包从同一安装包提取，需要 WebView2，与安装版共享用户数据目录，避免同时打开。更新清单内的下载地址在正式发布前不对公众生效。
- 证据见 records/artifacts.json、records/builds.jsonl、records/pulls.jsonl、logs/signatures 和 logs/source-build。压缩包内原始截图及日志使用相对路径，附件清单可用 sha256sum -c SHA256SUMS.txt 检查。

## Windows 原生端

[Windows 托管运行器](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50705603809) 下载已发布的 1.0.0，验证旧包后安装并创建“自测 01”。以最终 EXE 覆盖安装，检查新增入口、示例卷留存、刷题页面和浮窗，另启便携程序。原生 UI 自动化记录 PAPER True 与 WIDGET True。安装程序和便携程序哈希与本地交付一致。win/native-before 与 native-sample 是升级前对照图，其余三张是新版。未在用户个人电脑或不同 DPI 的多屏设备执行全量回归。

## Android 模拟器

模拟器为 GitHub 托管 x86_64 系统镜像，借助系统 ARM 转译运行同一签名 APK。设备版本、APK 哈希和原始画面见 [最终模拟器作业](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50705603804)、records/android*.txt 及 avd*/。结果同时依据运行画面和作业输出，图像检查用于分辨首页、兼容提示、新页面及返回后的状态。

早期修订 839f217 的 [首轮测试](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50704224868) 中，Android 14 二次启动和 Android 15 首次加载后 ADB 超时。使用 [替代镜像](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50704885910) 后，Android 15 完成测试，Android 14 有界面截图但 UIAutomator 文本为空，Android 13 镜像无法安装原 1.0.0 ARM64 包（ABI 不符）。这些失败和环境差异没有用于判定新版通过。未能确认此前 ADB 超时的根因。

**04c24c5 最终安装包**　原生测试直接使用交付的 ARM64 包。下列三台模拟器均核对了 APK 的 SHA-256，原始 PNG 收录在 Evidence.zip。

| 设备与路径 | 已验证 | 失败或未覆盖 |
|---|---|---|
| Android 11 · WebView 83，1.0.0 覆盖升级 | 旧版停在初始框架。新版显示中文和英文更新说明、版本号、重试按钮，点击重试、重新打开、息屏唤醒仍可看到指引 | 未在同一台设备更换系统 WebView。该旧组件无法进入学习页 |
| Android 14 · WebView 113，1.0.0 覆盖升级 | 安装成功，首次安装时间未变。重新拉起后有首页、刷题、强制停止重开、唤醒的画面 | 第一轮首次启动和组卷步骤截到系统桌面，首页断言失败。avd34/first.png、builder.png、afterback.png 保留了失败画面 |
| Android 15 · WebView 124，全新安装 | 启动、组卷、返回、后台切回、刷题、强制停止重开和息屏唤醒均有画面。作业通过 | UIAutomator 导出的文本为空，按截图比对界面并人工核图。没有在该镜像覆盖旧库 |


**Android 14 独立复测通过。** [复测作业](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50706552903) 在新的 API 34 镜像安装同一份 1.0.0，再覆盖升级至同一份 1.4.0。首次启动进入首页，组卷、系统返回、切到后台再恢复、进入刷题、强制停止重开及唤醒均有相符的原生截图。UIAutomator 文本为空，已额外逐图核查。记录中的旧版强制停止为测试步骤。未复现首轮异常，原因仍未确定。建议在实体 Android 14 设备覆盖升级并验证多次启动。见 records/recheck34.txt 及 recheck34/。


## 实体设备与外部服务

本次没有可直接操作的实体 Android 手机或 Windows 电脑。相机真实授权及拒绝、OCR 被系统中断、通知、输入法遮挡、后台进程回收、真实手写笔和双指操作、正常局域网内手机与电脑扫码联测、厂商 WebDAV 和真实 AI 供应商均未完整验收。原生端的空缺不能用浏览器结果代替。发布前优先复核现代 Android 反复冷启动和后台恢复，并用已备份的测试库在两台真实设备上检查配对、恢复与冲突。

## 浏览器、数据与协议

- Linux x86_64、Chromium 156.0.8078.79、Playwright。使用独立临时配置和合成题库。test.log 列出 53 组及用时，finaltests/ 保存逐组输出。复跑入口在源码 desktop/frontend/qa/run.py，旧库升级另传 DESK_BASE。0.9.0 和 1.0.0 到最终版的隔离升级、回退均通过。八天轮换保留七份自动及一份手动备份，拒绝损坏迁移包。
- 日志导出保留行号，排除题干、源文件名与随机测试口令。修复前的快照保留两张不同图片，完全相同的重复图在导出时会去重。额外测试包括第 14/20 题计时和答案恢复、120 页 PDF 位置与批注、手动锚定、套索、模板修改复用、五队列和空集、两天后词汇排期、长按、侧滑、多选、撤销、标签草稿及分栏。细节见 CHECKLIST.md 的 R01–R43 与 T01–T18。两份截图 PDF 各自先列原生端或模拟器截图，再列 18 张浏览器实拍。截图内试题和学习记录均为测试数据。
- AI 使用模拟响应，覆盖限定前三章、越界拒绝、外发预览、追问、变式确认、摘要、翻译、诊断、制卡、改分和取消。没有请求真实用户 API。引文匹配仍需人工判断语义。旧二进制 DOC/PPT 保留原件供导出，Office XML 偏重正文提取，精确保留排版建议用 PDF。
- WsgiDAV 4.4.1 在本地回环 HTTPS 上提供真实读写。使用临时自签证书，两个测试浏览器配置仅在隔离测试时允许该证书。第二个配置验证原件摘要、批注和题目。双方离线修改同一题并选择保留两份后，两端各只保留一个左侧和一个右侧版本。错误口令得到 HTTP 401，原数据仍在。logs/dav-pair 包含自签证书首次握手提示及随后实际请求。模拟请求另测删除冲突及上传失败保护。
- 二维码像素解码、有效期、撤销和续传在浏览器测试。[独立协议测试](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50650190576) 使用同机双端 TCP，复用原生 Rust 收发逻辑并去除 Tauri 命令包装，验证两块下载、重复读取、撤销及上传重试。原生代码在最终修订未变。临时配对要求同一局域网的 IPv4 连接，单包约 18 MB 以内，续传限有效会话。WebDAV 原件需要手动启用加密和附件同步。

## 大库复测

每版三轮，混合执行顺序。每轮载入 10,000 题和 20,926 个词，重新加载后离线搜索 100 次。每次检查结果数为 1 至 30，练习列表最多 30 行。表中为三个单轮统计量的中位数，时间单位为毫秒。RSS 为 Chromium 子进程树的合计峰值，可能重复计算共享页。它不能代表单个原生应用占用。JS 堆为每轮六次采样的最大值。原始记录见 logs/bench.jsonl。

| 版本 | 重载 | 打开搜索 | 搜索 P50 | 搜索 P95 | JS 堆 MiB | 进程树 RSS MiB |
|---|---:|---:|---:|---:|---:|---:|
| 1.0.0 | 2367 | 137 | 27.05 | 33.4 | 96.7 | 906.0 |
| 1.4.0 | 2252 | 133 | 26.65 | 32.7 | 110.6 | 928.2 |

三轮样本下，新版的重载中位数和搜索 P95 略低，JS 堆采样和进程树 RSS 较高。没有据此推断真机更快或更省内存。
