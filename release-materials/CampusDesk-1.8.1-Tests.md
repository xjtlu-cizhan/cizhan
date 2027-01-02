# Campus Desk v1.8.1 测试记录

本次从 [v1.8.0](https://github.com/xjtlu-cizhan/cizhan/releases/tag/v1.8.0) 更新至 [54cd6bf](https://github.com/xjtlu-cizhan/cizhan/commit/54cd6bfd1058e3b222d14ca5cb4d2e8faf4fafc5)。安装前请先备份学习记录和原件。此记录区分了安装包检查、浏览器自动测试和仍需实机验证的内容。

## 安装包

[GitHub Actions 双端构建](https://github.com/xjtlu-cizhan/cizhan/actions/runs/53270559017) 的源提交与发布提交一致。下载的两个构建压缩包均已核对 GitHub 记录的 SHA-256。最终文件摘要见 SHA256SUMS.txt。

| 平台 | 检查结果 |
| --- | --- |
| Android ARM64 | 包名 com.cizhan.campusdesk，版本 1.8.1，版本码 1008001，原生库 arm64-v8a。apksigner 验签通过。与 v1.8.0 APK 的证书 SHA-256 一致 |
| Windows x64 | x64 构建的 NSIS 安装程序，文件版本 1.8.1。使用应用的更新公钥验证 Tauri 更新签名和签名附带的版本信息 |

Windows 的校验针对应用内更新签名。Android 证书检查不涵盖设备实际安装或系统迁移。

## 浏览器与数据

在 Linux 上用 Playwright 1.62.0 和 Chromium 156.0.8078.79 运行，初始视口 390 × 842、1366 × 842。以下 18 个脚本各跑两个宽度，全部通过。使用隔离的浏览器存储、合成题库和生成的 PDF。部分场景在内存中注入测试数据和函数入口。未在生产数据上执行。

| 场景 | 脚本 | 核查内容 |
| --- | --- | --- |
| 主题与离线 | theme181、offline181 | 8 种预设、无效输入、保存、取消、重开、重置。大字配明暗模式，在红、绿、黑、白四种自选颜色下，答对、答错、待评颜色保持可区分 |
| 兼容与学习流程 | regress171、journey180、upgrade180、legacy181 | 旧问题 B1 至 B9、按卷练习、旧版 1.7.0 和 1.8.0 写入的样例数据升级、重开、备份恢复与重复导入。检查题目归属、草稿、图片、笔记和原成绩 |
| PDF 与重复入库 | pdf181、batch81、studio80、import181、import160、repeatPDF | 双栏、跨页、重号、改号、手填、拆合与稍后继续。未重新确认的自动答案不判分。同一份 8 题试卷和答案再次导入，沿用后没有新增题目。重开后旧作答、核对状态、草稿和笔迹对象保持一致 |
| 复习与暂存 | rounds181 | 只排期、改期均计 0。独立作答两次计 2，撤销一次计数后为 1。跨日、重开、同题三轮切换 C → A → B、回收站、写入及事务失败 |
| 地图与加练 | share181、map170、interaction160 | 本卷分享和全库备份、外卷标记、同名节点、共享笔记、地图导入导出。25 个词按 10、10、5 轮换，正式排程和目标不变 |
| 结果与搜索 | report150、report181 | 搜索切换保留关键词，满分、待自评、原题与换题结果、回到原题、时间不足 |

另测 390 × 842 横竖切换，以及 1093 × 674、设备像素比 1.25 下的弹窗宽度、Tab 导航、Escape 取消和导出取消。主题色生成函数另用 4096 个样本各测明暗两种模式，共 8192 组，指定按钮和强调文字的对比度均达到 4.5∶1。未做全站无障碍认证。

## 复测与限制

- 仓库脚本在 desktop/frontend/qa 中。补充脚本 repeatPDF、layout.py、日志和截图在 Screenshots.zip 内。源仓库构建需保留根目录 index.html 作为词库数据源。请使用独立浏览器配置。
- 在仓库根目录运行下列命令。另一个终端按脚本名和宽度启动测试。legacy181 依赖指向原版 1.8.0 页面文件的 DESK_V180_HTML，upgrade180 依赖 v1.7.0 的 Git 历史。

~~~sh
node desktop/scripts/copy-web.mjs
python3 -m http.server 8270 --bind 127.0.0.1 --directory desktop/dist
# 另开终端，替换本机浏览器路径
export DESK_URL=http://127.0.0.1:8270/
export CHROMIUM_PATH=/usr/bin/chromium
python3 -u desktop/frontend/qa/test.py 390 < desktop/frontend/qa/pdf181
~~~

- 离线场景通过内存提供本地构建的 HTML，关闭浏览器网络并拒绝其他请求后重载。未验证所有浏览器直接打开本地文件的行为。
- 测试仅覆盖上面列出的场景。尚未在 Android ARM64、Windows x64 实机上做覆盖安装、系统取色、手写和跨设备传输测试，尚未开展 5 人学生试用。真实扫描件的识别效果依原件而异，自动答案仍请逐题核对。
