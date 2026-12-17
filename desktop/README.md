# Campus Desk 0.9.0 开发说明

## 0.9.0 统一界面预览

首页按今日任务组织，宽屏显示右栏。学习中心可搜索所有工具。刷题页的试卷视图优先展示题组并保留未组卷题目，题目视图按单题显示，收藏视图包含收藏的试卷与单题。错题本的存疑题、错因分析和知识库移入管理菜单。手机右上角的＋可录题和导入材料。沿用原有本地数据结构。

在 desktop 目录使用 Node.js 22+、Python 3.10+ 执行 npm run web。生成的 dist/index.html 不入库。frontend/build.py 按顺序拼接 shell、math、reader、planner、study 五个 HTML 片段，再嵌入脚本、样式和字体。vendor/offline 中的资源按编号拼接。全部六项资源均按 checksums.json 校验 SHA-256。

首次构建需要联网获取 Tesseract.js Core 5.1.1 的 LSTM 引擎和 PDF.js 4.10.38 Worker。离线构建可提前将 build.py 中两个固定链接的原始文件保存到 desktop/node_modules/.cache/campus-desk/ocr-core.bin 和 pdf-worker.bin。npm ci 会清理 node_modules，请在安装依赖后准备缓存。生成页面运行时无需下载这两项资源。

## 0.8.1 双栏与对照阅读修正

- 对 PDF 题图边缘做空白检测，跨页、跨栏时丢弃空白切片。没有文字层但含图形的续图会保留。双栏批量回归覆盖两套、四份 PDF 共 16 题及对应答案。
- 桌面端并排阅读扩大到可用宽度，窄屏保持上下排列。对照阅读可以独立翻页。

## 0.8.0 试卷与学习资料

- 在「刷题 → 试卷配对」多选 PDF，逐份核对配对。支持带文字层、常见题号的单双栏试卷，每份最多 100 页。保留题图、解析图和来源，识别结果需人工核对。扫描件沿用图片切题。可合并相邻题、拆分题目或恢复最近一次录入草稿。
- 「我的试卷 → 管理 → 小问与分值」支持按 3+5 格式设定小问。整卷和模考分框作答，交卷后可按 0.5 分自评。答题时标记猜测或不确定，稍后在待核对中重练。试卷可按文件夹批量整理、按分数排序、逐题对比两轮结果。
- 归档需要错后跨三个日期答对。猜测和不确定不计入归档。满 30 天可抽查，答错回到错题本。
- 首页提供知识库、资料中心、目标成绩与学习诊断。个人笔记、关联练习、反例与复习卡贯通。资料中心支持并排阅读原始 PDF、搜索文字、书签、笔记转卡和多色荧光笔。DOCX、XLSX 首张表仅提取文字。目标成绩使用用户填写的权重和成绩。
- 在现有词本中进行拼写、听写或例句听写，记录本轮错词并重练。发音依赖系统语音。学习工具的 AI 请求可设每日次数和自填单价估算，不涉及独立聊天或服务商账单。
- 在「资料迁移」选择 PDF 原件和批注（每包原件合计至多 64 MB，迁移包至多 192 MB），同时迁移学习记录、课程目标、个人笔记、书签、录入与整卷文本草稿。计时中的模考、独立媒体和密码不随包迁移。导入前先备份，合并时保留已有批注和本机草稿。
- 迁移包可设置口令。WebDAV 支持可选加密文件 campus-desk.protected.json，使用 PBKDF2-SHA256 600000 次迭代和 AES-256-GCM。所有设备需选同一模式。切换后手动重新启用自动同步，旧明文文件不会删除。加密口令仅当次可用，无法找回。WebDAV 应用密码默认仅在当前会话保留，主动勾选记住时才明文存于设备。原始课件和书签仍通过迁移包带走。
- 可通过 Alt+I、Alt+K、Alt+G 打开配对、知识库和目标成绩。新增回归测试覆盖小屏、桌面、双栏 PDF、分步评分、加密迁移与模拟 WebDAV。未引入独立账号或专业词库。

## 0.7.0 录入、练习和复习

- 顶部的「＋」统一收纳试卷、图片、手工录题、课件、互传和支持设备的相机。电脑可拖入一份 PDF 或一组图片，也可直接粘贴截图。首页可继续最近打开的卷和词本、折叠日程，在「日历」看学习记录和目标完成情况。
- PDF 按页渲染。单栏文字版可选「按题号切剩余页」，识别常见题号、分值、选项，跨页的下一段接入上一题。保存前核对原题号、题图、页眉和分值。多栏、扫描件或复杂公式可手动框选，保留原题图。匹配答案还支持上下两行的题号和选项。
- 「刷题 → 我的试卷」支持置顶和收藏。打开题组后切换整卷、逐题、分屏，手机窄屏上下阅读，宽屏左右排列。交卷后点复盘题号定位，限时模考可查看慢题。试卷管理可以提取生词。长按单题打开多选，批量追加考点、设项目、删除。手机左滑、电脑悬停显示删除，确认后 7 秒内能撤销，再晚可去回收站。长列表每页 30 项，点击中间页码可跳转。
- 「错题本 → 错题复习卷」优先列出已到期、连续错和错误率高的题，最多 10 道。题图可手动遮挡局部，遮挡保存在本机，原始图片仍保留，分享前请核对内容。「已归档」可恢复、关闭连续三次答对自动归档。再答错自动回到列表。原有五档自评保留。
- 「背单词 → 双向闪卡」支持英译中、中译英、交替。学科短文点词查义。安卓连续听词使用系统 TTS，需支持中英文语音，播放后保持应用在前台直至开始朗读。可在应用内或系统通知停止，通知显示、锁屏播放可能受到系统设置限制。
- 安装版「全部工具 → 桌面组件」在 Windows 打开置顶小窗。Android 在桌面的小组件列表添加，数据来自最近一次打开工作台时的本地统计。安装包构建时自动添加所需原生文件。
- 安装版「＋ → 局域网互传」选择一份试卷或当前词本，接收方输入地址和配对码，确认后另存。只在可信的同一局域网使用，需要私有 IPv4 和设备间互通，每次最多约 18 MB，发送页关闭或 3 分钟后停止。配对信息只交给收件人。不会同步账号或学习进度，原始 PDF 需另存。AI 薄弱点分析需单独配置和确认。
- 更新前建议在「空间与备份」导出校验备份。原始 PDF、批注和未交卷草稿需单独保留。测试可在 desktop 路径构建后运行 python frontend/qa/run.py，需 Playwright Chromium 和 PyMuPDF。互传用例模拟原生传输，覆盖加解密、错误配对码与导入确认，仍需在真实设备测试网络、语音和桌面组件。

## 0.6.1 操作与界面

- 首页「常用功能 → 自定义」可以选择最多四个入口，顺序按选择先后排列。移动端和桌面端均可在「全部工具」按用途筛选或搜索，Ctrl + K 还可以查试卷和功能。
- 首页优先提示计时中的模考，其次为最近打开且已作答的整卷草稿和未完成的逐题练习。整卷点「继续」定位到第一道空题。其他试卷草稿可从「我的试卷」分别恢复。快捷入口、未交卷答案保存在当前设备。
- 刷题和错题本都能直接选择 PDF。选文件后检查范围、切题、确认学科和入库题数。在错题本录入时默认同时加入错题本。录入后可以在「刷题 → 题库管理」批量删除或恢复题目，试卷的解散操作在「管理试卷」内。
- 「错题本 → 今日复习」右上角为全部学科到期数量。五档复习仍分别间隔 1、2、4、8、21 天。背单词顶部是选词库、卡片、听写和语境训练。
- 复用 0.6.0 的数据结构。旧版已存题组可按原题编号恢复手写和文字答案。安装前建议备份学习数据并另外保留原 PDF 与批注。

## 0.6.0 预览版

- 在刷题页打开「我的试卷」，添加示例卷或导入自己的试卷。「管理」中可编辑、排序、拆卷、复制、打印、共享与匹配答案。智能切题识别出的题号和分值需要核对，尤其是双栏、手写和非连续编号。可以在编辑页手动修改原题号、分值和考点。重复题号、已有答案默认不写入。题组按已答题计分，限时考试统计未答题。历史记录从 0.6.0 起收集。
- 「PDF 阅读」支持翻页、框选录题、摘词、手写、高亮与读书笔记。新导入的原件保存在独立的本机 IndexedDB 中，按 SHA-256 去重。题库备份和分享不包含原 PDF 和批注，请另存批注 PDF。删除原件会同时清除本机批注，已保存题图仍保留。旧题没有原文件和可靠页码时不显示原文链接。
- 「错题本 → 今日复习」每天选至多十道到期题。连错计数使用已判练习，忽略手工记错。知识点地图计算已判作答正确率。学科时间仅使用实际计时的已判记录。按需使用的 AI 服务需自行配置，图像任务需要支持图片的模型。发送前会提示内容与费用。
- Ctrl+Shift+P、Ctrl+Shift+M、Ctrl+Shift+L 分别打开试卷、考点地图和 PDF 书架。工具菜单提供示例题、学习月报、备份和空间管理。
- 题组 JSON 只包含试题、题库解析、题图和答案。分享前请核对内容及授权。接收的题组需重新核对答案才能确定性判分。

## 构建数据

请保留仓库根目录的 index.html。构建从其中词斩的 dict-data 和 sent-data 读取词典与双语例句，不运行该网页脚本。共 11,247 条释义、6,864 个带例句的词条、21 个可选词本，词本间存在重叠。词斩原有双语语料标注为 Tatoeba (https://tatoeba.org，CC BY 2.0 FR，https://creativecommons.org/licenses/by/2.0/fr/)。另有本次新增的学科释义、例句和短文。原语料未附逐句作者清单，商店发行前应复核署名和再分发授权。

考试分类 vendor/levels.json 根据 https://github.com/skywind3000/ECDICT 的 ecdict.csv 提取 gk、cet4、cet6、ky、ielts、toefl 标签，与本仓库词典交叉筛选。按 frq 或 bnc 词频排序后分为两档，仅供学习，非官方全量大纲。许可证见 vendor/EDICT-LICENSE。源 CSV SHA-256 为 d1ecbdf9ee2b920afb6f430ca6b6bb9f559588cf0dff86e04bd255f9390843cc。

原生构建使用 Rust stable 和 Tauri 2 平台依赖。执行 npm ci，随后 npm run dev 或 npm run build。安卓还需要 Android SDK、NDK 和 JDK。原生桥接位于 src-tauri/src。

从仓库根目录执行 python -m pip install playwright pymupdf 和 python -m playwright install chromium，再执行 python desktop/frontend/qa/run.py。测试使用隔离浏览器与合成数据。

## 原有平台说明

下文保留旧版平台说明。涉及旧网页复制、构建入口和版本的说明以本文上半部分为准。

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
3. 想发正式版本：
   ```
   node scripts/bump-version.mjs campus-desk 0.3.0   # 工作台；词斩用 cizhan，两个一起用 both
   node scripts/bump-version.mjs                     # 只看当前版本号（三处不一致会提示）
   ```
   它会一起改好 `tauri.conf.json`、`package.json`（含 package-lock）、`Cargo.toml` 和 `Cargo.lock` 里的版本号。
   **版本号必须比上一版大**，否则已安装的 App 收不到更新。提交、合并到 master 后推送标签：
   ```
   git tag v0.3.0 && git push origin v0.3.0
   ```
   全部构建完后会自动生成一个**草稿** Release（附带工作台和词斩的全部安装包、SHA256SUMS.txt，以及自动更新清单
   `campus-desk-latest.json` / `cizhan-latest.json`），到 GitHub → Releases 检查后点 **Publish release**。
   草稿不再标记为「预发布（Pre-release）」：发布后它就是 **Latest**，已安装的 App 就会收到更新提示。
   不想让大家马上更新的测试版，发布时手动勾上「Set as a pre-release」即可（App 只看 Latest）。

Windows 10 / 11 都自带 WebView2，安装包里也带了它的安装器，不需要另外下载。

## 自动更新

- **电脑版（Windows / Linux）**：打开 App 几秒后在后台查一次新版本（不影响使用）。有新版本时弹出提示，显示版本号和更新说明，
  点「立即更新」才会下载；下载完先校验签名，校验通过才安装，装好自动重启成新版本。点「稍后」这次打开期间不再提示。
  也可以在「设置」页最下面的「App 更新 → 检查更新」手动检查。用的是 Tauri 官方的 updater 插件：
  Windows 运行新的安装包（之前用 `-setup.exe` 装的就用新的 `-setup.exe`，用 `.msi` 装的就用 `.msi`），
  Linux 的 AppImage 直接替换文件；`.deb` 版按插件的做法会弹出系统密码框（pkexec）安装（这一条还没实测）。
- **安卓版**：Tauri 的更新插件不支持安卓，所以改成提示下载：每天最多自动查一次 GitHub 上最新的 APK，
  有新版本时弹出提示，点「下载新版本」交给手机浏览器下载，下载完点开 APK 选「更新」覆盖安装（签名相同，数据保留）。
- 没网、GitHub 连不上、查询太频繁时，自动检查不会弹任何错误；只有手动点「检查更新」才会提示失败原因。
- 现在已经装着的 0.2.0（工作台）/ 0.1.0（词斩）还没有更新功能，需要手动装一次下一个版本，之后就能自动更新了。
  另外之前的 v0.1.0、v0.2.0 都是「预发布」，GitHub 的 Latest 只认正式发布，所以要等第一个正式发布之后才会有更新提示。

### 一次性设置：更新签名密钥

电脑版的更新包必须用私钥签名，App 里内置对应的公钥，下载后对不上就拒绝安装（防止被篡改的安装包）。
工作台和词斩**共用一把密钥**：两个 App 在同一个仓库、同一个工作流里构建，能拿到一个 Secret 的人也能拿到另一个，
分开两把并不更安全，只会多一套要保管的东西。

1. 生成密钥（在自己电脑上，只做一次；会让你设置一个密码）：
   ```
   cd desktop
   npx tauri signer generate -w ~/.tauri/campusdesk-updater.key
   ```
   Windows PowerShell 里把路径写成 `$HOME\.tauri\campusdesk-updater.key`。
   生成两个文件：`campusdesk-updater.key`（私钥，**绝对不要提交到仓库**）和 `campusdesk-updater.key.pub`（公钥）。
   私钥和密码请另外备份（例如密码管理器）：**丢了就再也发不出能自动安装的更新**，只能让大家手动重装。
2. 把公钥填进两个 App 的配置（替换 `plugins.updater.pubkey` 里的 `REPLACE_WITH_UPDATER_PUBLIC_KEY`）。在仓库根目录运行：
   ```
   node -e "const fs=require('fs'),k=fs.readFileSync(process.argv[1],'utf8').trim();for(const f of ['desktop/src-tauri/tauri.conf.json','desktop-cizhan/src-tauri/tauri.conf.json']){const c=JSON.parse(fs.readFileSync(f,'utf8'));c.plugins.updater.pubkey=k;fs.writeFileSync(f,JSON.stringify(c,null,2)+'\n')}" ~/.tauri/campusdesk-updater.key.pub
   ```
   （或者手动打开两个 `tauri.conf.json`，把 `.pub` 文件的全部内容粘贴进 `"pubkey": "..."`。）然后提交。
3. 把私钥和密码存成仓库 Secrets（需要先 `gh auth login`）：
   ```
   gh secret set TAURI_SIGNING_PRIVATE_KEY --repo xjtlu-cizhan/cizhan < ~/.tauri/campusdesk-updater.key
   gh secret set TAURI_SIGNING_PRIVATE_KEY_PASSWORD --repo xjtlu-cizhan/cizhan
   ```
   第二条会提示输入密码（生成时设的那个）。也可以在 GitHub → Settings → Secrets and variables → Actions 里手动添加。

没配置 Secrets 时构建照样成功，只是不生成签名和 `*-latest.json`（构建日志里有黄色警告），这一版的用户收不到自动更新。
配置了 Secrets 但忘了填公钥时，构建会直接报错提醒。

### 签名密钥在哪、怎么换成自己的

现在两把签名密钥（安卓 APK 签名、电脑版更新签名）**只存在仓库 Secrets 里**，本地没有留副本。
平时发版完全不用管它们：GitHub Actions 会自动用 Secrets 签名。Secrets 存进去之后谁都读不出来，只能覆盖。

什么时候需要自己生成新密钥：想把签名完全换成自己的，或者 Secrets 被删了。按下面做**一次**，之后就一直用这一套，
**不要每次发版都重新生成**（每生成一次就是一把新钥匙，已安装的 App 都认不出来）。

1. **安卓签名**（在自己电脑上，需要装 JDK 17）：
   ```
   keytool -genkeypair -keystore campusdesk-release.jks -alias campusdesk \
     -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Campus Desk"
   ```
   会让你设一个密码（store 密码和 key 密码用同一个）。然后存进 Secrets：
   ```
   base64 -i campusdesk-release.jks | gh secret set ANDROID_KEYSTORE_BASE64 --repo xjtlu-cizhan/cizhan
   gh secret set ANDROID_KEYSTORE_PASSWORD --repo xjtlu-cizhan/cizhan
   gh secret set ANDROID_KEY_ALIAS --repo xjtlu-cizhan/cizhan --body campusdesk
   ```
   Windows PowerShell 里第一条改成：
   `[Convert]::ToBase64String([IO.File]::ReadAllBytes("campusdesk-release.jks")) | gh secret set ANDROID_KEYSTORE_BASE64 --repo xjtlu-cizhan/cizhan`
2. **电脑版更新签名**：按上面「一次性设置：更新签名密钥」的 1–3 步做（生成、填公钥并提交、存 Secrets）。
3. 发一个新版本（改版本号 → 合并 → 打标签 → Publish）。
4. 换了密钥之后，**已经装了旧版的人要手动重装一次**：
   - 安卓：签名变了，不能直接覆盖安装。先在 App 里导出备份（工作台：数据与备份 →「导出完整备份」），卸载旧版，装新版，再用「导入 / 恢复」导回来。
   - Windows / Linux：旧版收不到这次的更新提示，手动下载新安装包装一次即可，数据会保留。
   之后的版本又会正常自动提示更新。

本地的 `.jks`、`.key` 文件和密码可以留一份备份（密码管理器里），也可以像现在这样只放在 Secrets 里；
只放 Secrets 的代价是：哪天 Secrets 丢了，就要按上面换一次密钥、大家重装一次。

### 国内镜像（可选）

GitHub 在国内经常很慢。可以把每次发布的文件再放一份到国内能快速访问的地方，App 会**先查镜像，镜像连不上或出错再查 GitHub**：

1. 准备一个公开可读、支持 https 的目录，例如阿里云 OSS / 腾讯云 COS 的存储桶（推荐，按流量计费，很便宜），
   地址形如 `https://<bucket>.oss-cn-hangzhou.aliyuncs.com/releases`。
   Gitee 的 Release 附件也能用，但单个文件有大小限制（AppImage 约 85 MB），而且地址里带版本号，不适合放固定的 `*-latest.json`。
2. 设置仓库变量（不是 Secret），之后构建出来的 App 会内置这个地址：
   ```
   gh variable set UPDATE_MIRROR --repo xjtlu-cizhan/cizhan --body "https://<bucket>.oss-cn-hangzhou.aliyuncs.com/releases"
   ```
3. 以后每次发版，发布任务会多出一个 `mirror-upload` 构建产物（Actions 运行页面最下面），里面是全部安装包和下载地址指向镜像的
   `campus-desk-latest.json` / `cizhan-latest.json`。在 GitHub 上点 Publish 的同时，把这些文件上传到镜像目录（覆盖旧的 `*-latest.json`）。

注意：镜像里的 `*-latest.json` 只要能访问到，App 就以它为准；忘了更新镜像，国内用户就要等镜像更新后才会收到提示。

## 在自己电脑上构建（可选）

需要 Node.js 和 Rust（`rustup`）。

```
cd desktop
npm install
npm run dev      # 开发模式，打开窗口
npm run build    # 生成安装包，在 src-tauri/target/release/bundle/
```

安卓还需要 Android Studio（SDK + NDK）和 Java 17，然后运行 `npx tauri android init`、`npx tauri android build --apk`。

## iPhone 版（非 App Store，需要 Mac）

同一套代码可以生成 iPhone 版。Xcode 工程由 `tauri ios init` 自动生成（在 `src-tauri/gen/apple/`，不进 git），不需要改代码。

**一次性准备（Mac）**：安装 Xcode，然后
```
brew install xcodegen cocoapods
rustup target add aarch64-apple-ios aarch64-apple-ios-sim
cd desktop && npm install && npx tauri ios init --ci
```

**在模拟器里运行（不需要苹果账号）**：
```
npx tauri ios build --target aarch64-sim --debug
xcrun simctl install booted "src-tauri/gen/apple/build/arm64-sim/Campus Desk.app"
xcrun simctl launch booted com.cizhan.campusdesk
```

**装到自己的 iPhone**：在 Xcode → Settings → Accounts 登录 Apple ID，得到 Team ID 后
```
APPLE_DEVELOPMENT_TEAM=你的TeamID npx tauri ios build
```
用数据线连 iPhone，用 Xcode（Window → Devices and Simulators）或 `xcrun devicectl device install app` 安装。免费 Apple ID 装的 App **7 天后需要重新安装**，最多同时 3 个。

**发给别人用**：需要苹果开发者账号（每年 99 美元），用 TestFlight（发邀请链接，每个版本 90 天有效）或 Ad Hoc（登记设备，每年最多 100 台）。不建议用「超级签 / 企业签」，违反苹果规定，随时会被吊销。

iPhone 版没有自动更新（只有电脑版有），新版本通过 TestFlight 或重新安装获得。

## 已知情况

- **导出**：电脑版存到「下载」文件夹；安卓版弹出系统的「保存到…」界面。已在真机（小米，安卓）上测过。
- **导入**：安卓上打开系统文件选择器，`.json` 备份、`.ics`、表格、PDF、图片都能选。已在真机上测过。
- **系统通知**：番茄钟和截止提醒在电脑和安卓上都走系统通知；安卓 13 及以上第一次会询问是否允许。已在真机上测过。
- **同步和 AI**：都通过 App 内置的网络请求（不受浏览器跨域限制），所以要在 App 里用；网页版会提示。还没用真实的坚果云账号和 AI 密钥测过。
- **安卓签名**：用仓库 Secrets 里的固定签名，新版本可以直接覆盖安装、保留数据。签名文件请妥善保管，丢了以后的更新就无法覆盖安装。
- **打印**：安卓 WebView 不支持打印，请到电脑版或浏览器里打印 / 另存为 PDF。
- **Obsidian 同步**：依赖的本地启动器不在仓库里，暂时不可用。
- **自动更新**：在 Linux 上用两个本地构建的版本（0.2.0 → 0.2.1）完整测过下载、签名校验、替换、重启；签名不对或安装包被改过时会拒绝安装。
  Windows 的安装流程和安卓的下载提示还没在真机上试过。
- **Mac / iPhone**：同一套代码可以构建，但目前没配置（Mac 版需要在构建配置里加回；iPhone 需要 Mac + Xcode + 苹果开发者账号）。
