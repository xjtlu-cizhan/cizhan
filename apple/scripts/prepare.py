"""Build the offline Apple UI from the same versioned HTML as Campus Desk."""

from pathlib import Path
import json

root = Path(__file__).resolve().parents[2]
apple = root / "apple"
desktop = root / "desktop"
web = apple / "build/site"
web.mkdir(parents=True, exist_ok=True)
assert json.loads((desktop / "package.json").read_text())["version"] == "1.4.0"
html = (root / "campus-desk/index.html").read_text()


def patch(old, new):
    global html
    if html.count(old) != 1:
        raise RuntimeError("Recheck Apple integration for " + old[:75])
    html = html.replace(old, new)


# Use the original blob exporter, notification adapter and request codec. The
# Android APK updater, Android MIME overrides and Android print shim do not apply.
shared = (desktop / "src-tauri/src/mobile-bridge.js").read_text()
shared = (
    shared[: shared.index("    // -------------------------------------------------------------- 2.")]
    + "  }\n"
    + shared[
        shared.index(
            "  // ---------------------------------------------------------------- 3."
        ) : shared.index("  // ---------------------------------------------------------------- 5.")
    ]
    + "})();"
).replace("if (MOBILE) {", "{", 1)
bridge = (apple / "Native/bridge.js").read_text().replace("@@shared@@", shared)
css = (apple / "Native/apple.css").read_text()
patch("</head>", "<style>" + css + "</style><script>" + bridge + "</script></head>")
patch("return /Android/i.test(navigator.userAgent);", "return !!window.__CAMPUS_DESK_MOBILE__;")
patch("canTakeStudyPhoto()?'Android':'Desktop'", "canTakeStudyPhoto()?'iOS / iPadOS':'macOS'")
patch("安卓锁屏计时尚未经过实机验证。", "允许通知后可在锁屏时接收倒计时提醒。")
patch(
    "Android screen lock has not been device-tested.",
    "Allow notifications for countdown alerts on the lock screen.",
)
html = html.replace(
    "按时间戳恢复，刷新后按时间戳恢复；安卓锁屏尚未实测。当前仅本机保存，跨设备互斥待账号服务接入。",
    "计时进度保存在本机，重新打开时会按时间戳恢复。",
)
html = html.replace(
    "安卓原生通知、手环转发、健康 SDK：待验证与开发。本版本不是原生安卓应用。",
    "可在系统设置中管理通知权限。尚未接入健康数据。",
)
html = html.replace(
    "Native Android notifications, wearable forwarding and health SDK integration are pending.",
    "Manage notifications in System Settings. Health data is not connected.",
)
patch(
    "platform:typeof AndroidFiles==='undefined'?'desktop':'android'",
    "platform:window.__CAMPUS_DESK_MOBILE__?'ios':'macos'",
)
patch("if(e.ctrlKey&&e.code==='KeyZ'", "if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'")
patch("if(!window.__CAMPUS_DESK_MOBILE__)return practiceWords('play');", "return practiceWords('play');")
widget = next(x for x in html.splitlines() if x.startswith("acts.widget70="))
patch(
    widget,
    """acts.widget70=()=>window.__CAMPUS_DESK_MOBILE__?panel(trD('今日学习','Today'),hint(get('widget70',{}).text||'—')+primary('nextTask',trD('继续学习','Continue'))):native70('desk_widget',{open:true});""",
)
patch(
    "if(!s){if(localStorage.getItem(key))localStorage.removeItem(key);return}",
    "if(!s){if(localStorage.getItem(key)){localStorage.removeItem(key);window.dispatchEvent(new Event('campusclock'))}return}",
)
patch(
    "if(data!==localStorage.getItem(key))localStorage.setItem(key,data)",
    "if(data!==localStorage.getItem(key)){localStorage.setItem(key,data);window.dispatchEvent(new Event('campusclock'))}",
)
library = (desktop / "frontend/library60.js").read_text()
patch(
    library[library.index("const fetch60=") : library.index("window.storePaper60=")],
    (apple / "Native/library.js").read_text(),
)
sync = (desktop / "frontend/sync140.js").read_text()
start = sync.index("commit:(staged,updates)")
patch(sync[start : sync.index("\n};", start)], "commit:appleCommit")
# Local file origins cannot create the module worker that PDF.js attempts
# before its own fallback. Initialize that bundled fallback explicitly.
pos = html.index("pdfModule.GlobalWorkerOptions.workerSrc=url(")
end = html.index(";}return pdfModule;", pos)
html = (
    html[:end]
    + ";globalThis.pdfjsWorker=await import(pdfModule.GlobalWorkerOptions.workerSrc)"
    + html[end:]
)
# Old WebKit cannot use dialog, structured clone or advanced selectors.
a = html.rindex(" var v=/(?:Chrome|Chromium)")
b = html.index("  document.getElementById('retry101')", a)
html = (
    html[:a]
    + """ if(!window.structuredClone||!window.HTMLDialogElement||!window.indexedDB||!window.CSS||!CSS.supports('selector(:has(*))')){
  document.body.innerHTML='<main style="padding:8vw"><h2>Campus Desk 1.4.0</h2><p>请更新至 iOS 或 iPadOS 17、macOS 14 或更高版本，然后重新打开。请勿删除本机数据。</p><p>Update to iOS or iPadOS 17, macOS 14 or later, then reopen the app. Keep your local data.</p><button id="retry101">重试 / Retry</button></main>';
"""
    + html[b:]
)
(web / "index.html").write_text(html)
today = (
    (desktop / "frontend/today.html")
    .read_text()
    .replace(
        "window.__TAURI_INTERNALS__.invoke('desk_widget',{open:false})",
        "window.webkit.messageHandlers.campus.postMessage({cmd:'desk_widget',args:{open:false}})",
    )
)
(web / "today.html").write_text(today)
print(web)
