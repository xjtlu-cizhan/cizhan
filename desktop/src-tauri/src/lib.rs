// 工作台 App：桌面（Windows / macOS / Linux）和手机（Android / iOS）共用这一份代码。
// 用系统自带的 WebView 打开打包在 App 里的网页版，完全离线运行；数据由网页自己的本地存储保存在 App 数据目录。
//
// 网页本身不改。App 专属的功能（手机导出、系统通知）由 mobile-bridge.js 在页面加载前注入，
// 它通过下面几个命令调用 Rust：save_export / notify_permission / notify_request / notify_send。
use tauri::{AppHandle, WebviewUrl, WebviewWindowBuilder};

/// 页面加载前注入的桥接脚本（导出、导入过滤、系统通知），只在 App 里运行。
const BRIDGE_JS: &str = include_str!("mobile-bridge.js");

#[cfg(desktop)]
mod downloads {
    use std::path::{Path, PathBuf};

    /// 网页里的「导出 / 下载」统一存到系统「下载」文件夹；同名文件自动加序号，不覆盖旧备份。
    pub fn unique_path(dir: &Path, name: &str) -> PathBuf {
        let candidate = dir.join(name);
        if !candidate.exists() {
            return candidate;
        }
        let p = Path::new(name);
        let stem = p.file_stem().and_then(|s| s.to_str()).unwrap_or("download");
        let ext = p.extension().and_then(|s| s.to_str()).map(|e| format!(".{e}")).unwrap_or_default();
        (1..).map(|i| dir.join(format!("{stem} ({i}){ext}"))).find(|p| !p.exists()).unwrap()
    }
}

/// 把网页导出的文件存到用户选的位置。
/// 手机上弹出系统「保存到…」界面（Android 返回 content:// 地址，由 fs 插件负责写入）；
/// 电脑版平时不走这里（仍由 on_download 存进「下载」文件夹），但命令同样可用。
/// 返回保存后的显示名；用户取消时返回 None。
#[tauri::command]
async fn save_export(app: AppHandle, name: String, mime: String, data: String) -> Result<Option<String>, String> {
    use base64::Engine;
    use std::io::Write;
    use tauri_plugin_dialog::DialogExt;
    use tauri_plugin_fs::{FsExt, OpenOptions};

    let bytes = base64::engine::general_purpose::STANDARD
        .decode(data.as_bytes())
        .map_err(|e| format!("文件内容无效：{e}"))?;
    let name = if name.trim().is_empty() { "工作台导出".to_string() } else { name };

    let dialog = app.dialog().file().set_file_name(&name);
    // Android 按 MIME 过滤并决定扩展名；电脑上按扩展名过滤
    #[cfg(mobile)]
    let dialog = dialog.add_filter("文件", &[mime.as_str()]);
    #[cfg(desktop)]
    let dialog = {
        let _ = &mime;
        match std::path::Path::new(&name).extension().and_then(|e| e.to_str()) {
            Some(ext) => dialog.add_filter(ext.to_uppercase(), &[ext]),
            None => dialog,
        }
    };

    // 阻塞式对话框不能在主线程调用；异步命令跑在后台线程，没问题
    let Some(path) = dialog.blocking_save_file() else {
        return Ok(None);
    };

    let mut opts = OpenOptions::new();
    opts.read(false).write(true).create(true).truncate(true);
    let mut file = app.fs().open(path.clone(), opts).map_err(|e| format!("无法写入：{e}"))?;
    file.write_all(&bytes).map_err(|e| format!("写入失败：{e}"))?;
    file.flush().map_err(|e| format!("写入失败：{e}"))?;
    drop(file);

    // content:// 地址对用户没意义，手机上只显示文件名
    #[cfg(mobile)]
    let shown = {
        let _ = path;
        name
    };
    #[cfg(desktop)]
    let shown = path.to_string();
    Ok(Some(shown))
}

/// 网页 Notification.permission 用的三种取值
fn web_permission(state: tauri::plugin::PermissionState) -> String {
    use tauri::plugin::PermissionState::*;
    match state {
        Granted => "granted",
        Denied => "denied",
        _ => "default",
    }
    .to_string()
}

/// 查询系统通知权限（不弹窗）。电脑上总是 granted。
#[tauri::command]
async fn notify_permission(app: AppHandle) -> String {
    use tauri_plugin_notification::NotificationExt;
    app.notification().permission_state().map(web_permission).unwrap_or_else(|_| "default".into())
}

/// 申请系统通知权限。Android 13 及以上会弹出系统的 POST_NOTIFICATIONS 授权框。
#[tauri::command]
async fn notify_request(app: AppHandle) -> String {
    use tauri_plugin_notification::NotificationExt;
    app.notification().request_permission().map(web_permission).unwrap_or_else(|_| "default".into())
}

/// 发一条系统通知（番茄钟到点、截止提醒等）。
#[tauri::command]
async fn notify_send(app: AppHandle, title: String, body: String) -> Result<(), String> {
    use tauri_plugin_notification::NotificationExt;
    let mut builder = app.notification().builder().title(title);
    if !body.is_empty() {
        builder = builder.body(body);
    }
    builder.show().map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![save_export, notify_permission, notify_request, notify_send])
        .setup(|app| {
            // 手机版先打上标记，桥接脚本据此接管 <a download> 导出
            #[cfg(mobile)]
            let script = format!("window.__CAMPUS_DESK_MOBILE__ = true;\n{BRIDGE_JS}");
            #[cfg(desktop)]
            let script = BRIDGE_JS.to_string();

            let builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .initialization_script(&script);

            #[cfg(desktop)]
            let builder = {
                use tauri::{webview::DownloadEvent, Manager};
                let dir = app.path().download_dir().ok();
                builder
                    .title("工作台 · Campus Desk")
                    .inner_size(1280.0, 860.0)
                    .min_inner_size(380.0, 600.0)
                    .center()
                    .on_download(move |webview, event| {
                        match event {
                            DownloadEvent::Requested { destination, .. } => {
                                if let Some(dir) = &dir {
                                    let name = destination
                                        .file_name()
                                        .and_then(|n| n.to_str())
                                        .filter(|n| !n.is_empty())
                                        .unwrap_or("工作台导出")
                                        .to_string();
                                    *destination = downloads::unique_path(dir, &name);
                                }
                            }
                            // 存好后用网页自己的 toast 告诉用户存到了哪里
                            DownloadEvent::Finished { path, success, .. } => {
                                let text = match (success, path.as_ref().and_then(|p| p.file_name())) {
                                    (true, Some(n)) => format!("已保存到「下载」文件夹：{}", n.to_string_lossy()),
                                    (true, None) => "已保存到「下载」文件夹".to_string(),
                                    (false, _) => "导出失败，请重试".to_string(),
                                };
                                let js = format!(
                                    "typeof toast==='function'&&toast({})",
                                    serde_json::to_string(&text).unwrap_or_default()
                                );
                                let _ = webview.eval(js);
                            }
                            _ => {}
                        }
                        true
                    })
            };

            builder.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("工作台启动失败");
}
