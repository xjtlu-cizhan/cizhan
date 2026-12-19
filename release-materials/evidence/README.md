# Campus Desk 1.0.0 验收证据

这些测试对应应用提交 [8ba60e3](https://github.com/xjtlu-cizhan/cizhan/tree/8ba60e3bc165103d51365cad100ed35f8a3e9136/desktop/frontend/qa)。辅助分支仅用来验证安装包和发送草稿附件。

- full.log 为 43 组回归结果，末列为秒。使用 run.py 中的用例与窗口宽度，双进程隔离执行。
- upgrade100.final、layout100.final 为升级、回退、断网和布局专项结果。
- wordDate100 验证跨日复习、导词、拼写及恢复，endurance 延长负载测试到 1500 次。两份脚本可作为 qa/test.py 的标准输入。输出分别见 wordDate100.log、perf-final.log。
- signatures-final.log 记录新旧 APK 签名证书、版本号和 Windows 更新签名校验。
- extra100 验证错题筛选、三种 PDF、Ctrl+S、Ctrl+N、Esc、Ctrl+V 和图片旋转。offline100 关闭联网并模拟语音不可用，验证离线复习。
- Android 14 与 15 的原生截图取自 [APK 安装测试](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50415549612)。安装包与草稿中的 SHA-256 一致。
- Windows 原生截图来自 [Windows 安装测试](https://github.com/xjtlu-cizhan/cizhan/actions/runs/50415328736)，before、sample 为旧版，after、practice、clock 为新版。
