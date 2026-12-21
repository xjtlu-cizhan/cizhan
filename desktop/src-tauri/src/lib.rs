// 工作台 App：桌面（Windows / macOS / Linux）和手机（Android / iOS）共用这一份代码。
// 用系统自带的 WebView 打开打包在 App 里的网页版，完全离线运行；数据由网页自己的本地存储保存在 App 数据目录。
//
// 网页本身不改。App 专属的功能（手机导出、系统通知）由 mobile-bridge.js 在页面加载前注入，
// 它通过下面几个命令调用 Rust：save_export / notify_permission / notify_request / notify_send / net_fetch，
// 以及自动更新用的 app_info / update_check / update_install / update_progress / update_restart / open_external。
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

// ---------------------------------------------------------------- 网络请求（同步、AI 共用）
// 网页直接 fetch 坚果云 WebDAV、DeepSeek 等第三方服务会被浏览器的跨域规则拦下；
// App 里改由 Rust 发请求，不受跨域限制。只允许 http / https，响应体以 base64 返回，大小上限 50 MB。
#[derive(serde::Deserialize)]
struct NetRequest {
    url: String,
    method: Option<String>,
    headers: Option<std::collections::HashMap<String, String>>,
    body_base64: Option<String>,
    timeout_ms: Option<u64>,
}

#[derive(serde::Serialize)]
struct NetResponse {
    status: u16,
    headers: std::collections::HashMap<String, String>,
    body_base64: String,
}

#[tauri::command]
async fn net_fetch(request: NetRequest) -> Result<NetResponse, String> {
    use base64::Engine;
    const MAX_BODY: usize = 50 * 1024 * 1024;
    let url = reqwest::Url::parse(&request.url).map_err(|e| format!("网址无效：{e}"))?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err("只支持 http / https 地址".into());
    }
    let method = reqwest::Method::from_bytes(request.method.as_deref().unwrap_or("GET").to_uppercase().as_bytes())
        .map_err(|_| "请求方法无效".to_string())?;
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_millis(request.timeout_ms.unwrap_or(60_000).clamp(1_000, 300_000)))
        .user_agent("CampusDesk/0.1")
        .build()
        .map_err(|e| e.to_string())?;
    let mut builder = client.request(method, url);
    for (k, v) in request.headers.unwrap_or_default() {
        builder = builder.header(k, v);
    }
    if let Some(b) = request.body_base64 {
        let bytes = base64::engine::general_purpose::STANDARD.decode(b).map_err(|e| format!("请求内容编码错误：{e}"))?;
        builder = builder.body(bytes);
    }
    let res = builder.send().await.map_err(|e| format!("网络请求失败：{e}"))?;
    let status = res.status().as_u16();
    let headers = res
        .headers()
        .iter()
        .filter_map(|(k, v)| v.to_str().ok().map(|v| (k.as_str().to_lowercase(), v.to_string())))
        .collect();
    let bytes = res.bytes().await.map_err(|e| format!("读取响应失败：{e}"))?;
    if bytes.len() > MAX_BODY {
        return Err("响应超过 50 MB".into());
    }
    Ok(NetResponse { status, headers, body_base64: base64::engine::general_purpose::STANDARD.encode(&bytes) })
}

// ---------------------------------------------------------------- 自动更新
// 电脑版（Windows / Linux）：官方 tauri-plugin-updater。从 GitHub Release 上的 <FEED>-latest.json 读到新版本后，
//   网页里弹出提示，用户点「立即更新」才下载；下载后先用 tauri.conf.json 里的公钥校验签名，再安装、重启。
//   Windows 是运行新的 NSIS / MSI 安装包（旧程序自动退出）；Linux AppImage 直接替换文件，.deb 通过 pkexec 安装。
// 安卓版：Tauri 的更新插件不支持安卓。网页里通过 net_fetch 查询 GitHub（或镜像）上的最新 APK，
//   提示后用 open_external 交给系统浏览器 / 下载管理器下载，用户点开覆盖安装（签名相同，数据保留）。
// 网页端的提示框、「检查更新」入口都在 mobile-bridge.js 里。

/// 本 App 在 Release 里的更新清单名：<UPDATE_FEED>-latest.json；APK 名以 <APK_PREFIX>- 开头。
const UPDATE_FEED: &str = "campus-desk";
const APK_PREFIX: &str = "CampusDesk";
const GITHUB_REPO: &str = "xjtlu-cizhan/cizhan";
/// 国内镜像（可选）：构建时设置环境变量 UPDATE_MIRROR，例如 https://cizhan.oss-cn-hangzhou.aliyuncs.com/releases
/// （CI 里读仓库变量 vars.UPDATE_MIRROR）。镜像目录里放 Release 任务生成的 mirror/ 文件夹内容。
/// 设置后先查镜像，镜像连不上或返回错误再查 GitHub。不设置就只用 GitHub。
const UPDATE_MIRROR: Option<&str> = option_env!("UPDATE_MIRROR");

fn update_mirror() -> Option<String> {
    UPDATE_MIRROR.map(|m| m.trim().trim_end_matches('/').to_string()).filter(|m| m.starts_with("https://"))
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct AppInfo {
    version: String,
    feed: &'static str,
    apk_prefix: &'static str,
    repo: &'static str,
    mirror: Option<String>,
    /// 电脑版能在 App 内直接安装更新；安卓版只能下载 APK
    in_app_install: bool,
}

/// 当前 App 版本号（tauri.conf.json 里的 version）。
#[tauri::command]
fn app_version(app: AppHandle) -> String {
    app.package_info().version.to_string()
}

/// 更新提示需要的信息：版本号、更新来源。
#[tauri::command]
fn app_info(app: AppHandle) -> AppInfo {
    AppInfo {
        version: app.package_info().version.to_string(),
        feed: UPDATE_FEED,
        apk_prefix: APK_PREFIX,
        repo: GITHUB_REPO,
        mirror: update_mirror(),
        in_app_install: cfg!(desktop),
    }
}

/// 用系统浏览器 / 下载管理器打开链接（安卓下载新版 APK、打开 Release 页面）。只允许 https。
#[tauri::command]
fn open_external(app: AppHandle, url: String) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    let parsed = reqwest::Url::parse(&url).map_err(|e| format!("网址无效：{e}"))?;
    if parsed.scheme() != "https" {
        return Err("只能打开 https 链接".into());
    }
    app.opener().open_url(parsed.as_str(), None::<&str>).map_err(|e| e.to_string())
}

#[derive(Clone, serde::Serialize)]
struct UpdateProgress {
    /// idle / downloading / installing / done / error
    phase: &'static str,
    downloaded: u64,
    total: Option<u64>,
    error: Option<String>,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateCheck {
    available: bool,
    current_version: String,
    version: Option<String>,
    notes: Option<String>,
    date: Option<String>,
}

impl Default for UpdateProgress {
    fn default() -> Self {
        UpdateProgress { phase: "idle", downloaded: 0, total: None, error: None }
    }
}

#[cfg(desktop)]
mod updates {
    use super::{update_mirror, UpdateCheck, UpdateProgress, UPDATE_FEED};
    use std::sync::Mutex;
    use tauri::{AppHandle, Manager};
    use tauri_plugin_updater::{Update, UpdaterExt};

    #[derive(Default)]
    pub struct UpdateState {
        pending: Mutex<Option<Update>>,
        progress: Mutex<UpdateProgress>,
    }

    fn set_progress(app: &AppHandle, f: impl FnOnce(&mut UpdateProgress)) {
        if let Ok(mut p) = app.state::<UpdateState>().progress.lock() {
            f(&mut p);
        }
    }

    /// 更新地址：tauri.conf.json 里的 plugins.updater.endpoints（GitHub），配置了镜像时把镜像放在最前面。
    /// 插件按顺序尝试：连不上或返回非 2xx 就换下一个。
    fn endpoints(app: &AppHandle) -> Vec<reqwest::Url> {
        let mut list: Vec<reqwest::Url> = Vec::new();
        if let Some(m) = update_mirror() {
            if let Ok(u) = reqwest::Url::parse(&format!("{m}/{UPDATE_FEED}-latest.json")) {
                list.push(u);
            }
        }
        let configured = updater_config(app, "endpoints")
            .and_then(|e| e.as_array())
            .cloned()
            .unwrap_or_default();
        for e in configured {
            if let Some(u) = e.as_str().and_then(|s| reqwest::Url::parse(s).ok()) {
                list.push(u);
            }
        }
        list
    }

    /// 把插件的英文错误换成用户看得懂的话（原文附在后面方便反馈）。
    fn friendly(err: &tauri_plugin_updater::Error) -> String {
        use tauri_plugin_updater::Error as E;
        let raw = err.to_string();
        let lead = match err {
            E::Minisign(_) | E::Base64(_) | E::SignatureUtf8(_) | E::SignedVersionMismatch { .. } | E::MissingSignedVersion => {
                "安装包签名校验失败，已取消更新（可能下载被篡改或不完整）"
            }
            E::Reqwest(_) | E::Network(_) => "网络连接失败",
            E::ReleaseNotFound => "暂时没有找到发布的新版本",
            _ => "更新失败",
        };
        format!("{lead}：{raw}")
    }

    fn updater_config<'a>(app: &'a AppHandle, key: &str) -> Option<&'a serde_json::Value> {
        app.config().plugins.0.get("updater").and_then(|u| u.get(key))
    }

    pub async fn check(app: AppHandle) -> Result<UpdateCheck, String> {
        let current = app.package_info().version.to_string();
        // 还没按 README 配置更新公钥的构建：不检查（装不了，免得白下载）
        let pubkey = updater_config(&app, "pubkey").and_then(|v| v.as_str()).unwrap_or("");
        if pubkey.is_empty() || pubkey.starts_with("REPLACE") {
            return Err("这个版本没有配置更新公钥，不能自动更新，请到 GitHub Releases 下载新版本".into());
        }
        let updater = app
            .updater_builder()
            .endpoints(endpoints(&app))
            .map_err(|e| friendly(&e))?
            // 只限制「检查」这一步；下载安装包不设超时（网速慢时也能下完）
            .timeout(std::time::Duration::from_secs(20))
            .build()
            .map_err(|e| friendly(&e))?;
        let found = updater.check().await.map_err(|e| friendly(&e))?;
        let out = UpdateCheck {
            available: found.is_some(),
            current_version: current,
            version: found.as_ref().map(|u| u.version.clone()),
            notes: found.as_ref().and_then(|u| u.body.clone()),
            date: found.as_ref().and_then(|u| u.date).map(|d| d.to_string()),
        };
        if let Ok(mut p) = app.state::<UpdateState>().pending.lock() {
            *p = found;
        }
        Ok(out)
    }

    pub async fn install(app: AppHandle) -> Result<(), String> {
        let update = {
            let state = app.state::<UpdateState>();
            if matches!(state.progress.lock().map(|p| p.phase).unwrap_or(""), "downloading" | "installing") {
                return Err("正在更新，请稍候".into());
            }
            let pending = state.pending.lock().map_err(|e| e.to_string())?.clone();
            pending.ok_or_else(|| "请先检查更新".to_string())?
        };
        set_progress(&app, |p| *p = UpdateProgress { phase: "downloading", ..Default::default() });
        let a1 = app.clone();
        let a2 = app.clone();
        let result = update
            .download_and_install(
                move |chunk, total| {
                    set_progress(&a1, |p| {
                        p.downloaded += chunk as u64;
                        p.total = total;
                    })
                },
                move || set_progress(&a2, |p| p.phase = "installing"),
            )
            .await;
        match result {
            Ok(()) => {
                set_progress(&app, |p| p.phase = "done");
                Ok(())
            }
            Err(e) => {
                let msg = friendly(&e);
                set_progress(&app, |p| {
                    p.phase = "error";
                    p.error = Some(msg.clone());
                });
                Err(msg)
            }
        }
    }

    pub fn progress(app: &AppHandle) -> UpdateProgress {
        app.state::<UpdateState>().progress.lock().map(|p| p.clone()).unwrap_or_default()
    }
}

/// 电脑版：检查有没有新版本（不下载）。
#[tauri::command]
async fn update_check(app: AppHandle) -> Result<UpdateCheck, String> {
    #[cfg(desktop)]
    return updates::check(app).await;
    #[cfg(mobile)]
    {
        let _ = app;
        Err("手机版请用 GitHub 查询新版本".into())
    }
}

/// 电脑版：下载并安装刚才检查到的新版本。进度用 update_progress 查询。
/// Windows 上安装包启动后 App 会自动退出；Linux 上安装完返回，再由网页调用 update_restart。
#[tauri::command]
async fn update_install(app: AppHandle) -> Result<(), String> {
    #[cfg(desktop)]
    return updates::install(app).await;
    #[cfg(mobile)]
    {
        let _ = app;
        Err("手机版请下载新的安装包".into())
    }
}

#[tauri::command]
fn update_progress(app: AppHandle) -> UpdateProgress {
    #[cfg(desktop)]
    return updates::progress(&app);
    #[cfg(mobile)]
    {
        let _ = app;
        UpdateProgress { phase: "idle", ..Default::default() }
    }
}

/// 安装完成后重启成新版本。
#[tauri::command]
fn update_restart(app: AppHandle) {
    app.restart();
}

mod nearby;

#[tauri::command]
async fn desk_widget(app: AppHandle, open: bool) -> Result<(), String> {
    #[cfg(desktop)]
    {
        use tauri::Manager;
        if !open {
            if let Some(main) = app.get_webview_window("main") {
                let _ = main.show();
                let _ = main.unminimize();
                let _ = main.set_focus();
            }
        } else if let Some(w) = app.get_webview_window("today") {
            let _ = w.show();
            let _ = w.set_focus();
        } else {
            WebviewWindowBuilder::new(&app, "today", WebviewUrl::App("today.html".into()))
                .title("今日学习 · Campus Desk").inner_size(328.0, 240.0)
                .resizable(false).always_on_top(true)
                .build().map_err(|e| e.to_string())?;
        }
    }
    #[cfg(mobile)]
    let _ = (app, open);
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            nearby::offer_nearby,
            nearby::stop_nearby,
            nearby::receive_nearby,
            nearby::open_pair,
            nearby::poll_pair,
            nearby::pair_block,
            desk_widget,
            save_export,
            notify_permission,
            notify_request,
            notify_send,
            net_fetch,
            app_version,
            app_info,
            open_external,
            update_check,
            update_install,
            update_progress,
            update_restart
        ])
        .setup(|app| {
            #[cfg(desktop)]
            {
                use tauri::Manager;
                app.handle().plugin(tauri_plugin_updater::Builder::new().build())?;
                app.manage(updates::UpdateState::default());
            }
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
                    .disable_drag_drop_handler()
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

            let _main = builder.build()?;
            #[cfg(desktop)]
            {
                use tauri::Manager;
                let dir = app.path().app_local_data_dir()?;
                std::fs::create_dir_all(&dir)?;
                let path = dir.join("desk-window.json");
                if let Some([x,y,w,h]) = std::fs::read(&path).ok()
                    .and_then(|b|serde_json::from_slice::<[i32;4]>(&b).ok()) {
                    if _main.available_monitors()?.iter().any(|m| {
                        let p=m.position();
                        let s=m.size();
                        x>=p.x && y>=p.y && x<p.x+s.width as i32-80 && y<p.y+s.height as i32-60
                    }) && (380..=16000).contains(&w) && (400..=12000).contains(&h) {
                        let _ = _main.set_size(tauri::PhysicalSize::new(w as u32,h as u32));
                        let _ = _main.set_position(tauri::PhysicalPosition::new(x,y));
                    }
                }
                let win=_main.clone();
                _main.on_window_event(move |e| {
                    if matches!(e, tauri::WindowEvent::CloseRequested { .. }) {
                        if let (Ok(p),Ok(s))=(win.outer_position(),win.inner_size()) {
                            let bounds=[p.x,p.y,s.width as i32,s.height as i32];
                            if let Ok(data)=serde_json::to_vec(&bounds) {
                                let _ = std::fs::write(&path,data);
                            }
                        }
                    }
                });
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("工作台启动失败");
}
