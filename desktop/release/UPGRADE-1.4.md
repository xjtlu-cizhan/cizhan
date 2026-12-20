# 基线与测试入口

以发布标签 v1.0.0 和 #16 同一提交 8ba60e3bc165103d51365cad100ed35f8a3e9136 为基线。核查时 master 为 bddcc77fcac66834624fbae6984060cb9f639576，只有落后的三个提交。发布前先核查 #16、其后的五个堆叠 PR、上一版报告与清单。不要用推送标签启动发布任务。

- 既有功能包括离线 OCR、PDF 书架、WebDAV、局域网加密传输、错题档位、多卷引用和词汇记忆。保留已有 MIT 许可的 ts-fsrs 实现。没有复制独立词斩的调度代码。
- 完善项包括升级回退、分值分配、答案隔离、资料跳转、重排和同步冲突。新增启动引导、受限组卷、地图、原卷画布、引用校验和扫码配对。分版本变化见 CHANGELOG.md。
- 原有 CHECKLIST.md 与 BASELINE.md 属于 1.0.0。新版 43 项与 18 个场景的证据汇总在 1.4.0 草稿附带的 TEST-REPORT.md。
- 运行 desktop 下 npm ci 和 npm run web。前端构建复用根目录独立词典及有哈希校验的离线资源。测试使用 Python、Playwright、Chromium 和 PyMuPDF。运行 python desktop/frontend/qa/run.py。指定 CHROMIUM_PATH 和 DESK_URL 可使用本地 HTTP 服务。旧库升级用同源 DESK_URL 和 DESK_BASE 指向旧包的 index.html，分别将 qa/upgrade100 或 qa/upgrade101 重定向到 qa/test.py 390 的标准输入。
- 复习指标只计算 correct 和 wrong。少于三条显示数据不足。百分数为四舍五入后的正确率百分值减每次错误两点（最多十二点）和超过三分钟的样本比例乘十，最低为零。低于 55 为薄弱，至少 80 且正确题号至少两个才标记掌握。自评的原有间隔在样本足够后乘以 0.45 加得分除以 125，间隔过长再乘 0.8，最近一次答错再乘 0.5，四舍五入后最少一天。可手动改期。
- PDF 和 PPTX、DOCX、XLSX、图片等原件以内容摘要标识。二维码生成采用 qrcode-generator 1.4.4（MIT），识别采用 jsQR 1.4.0（Apache-2.0）。两者随应用离线加载。WebDAV 原件只在加密和单独开关均开启时传输。临时设备配对只接受局域网 IPv4，单包约 18 MB 内。严格 AI 引文是片段匹配，仍需复核语义。
