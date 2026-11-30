// 工作台 App：桌面（Windows / macOS / Linux）和手机（Android / iOS）共用这一份代码。
// 用系统自带的 WebView 打开打包在 App 里的网页版，完全离线运行；数据由网页自己的本地存储保存在 App 数据目录。
use tauri::{WebviewUrl, WebviewWindowBuilder};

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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()));

            #[cfg(desktop)]
            let builder = {
                use tauri::{webview::DownloadEvent, Manager};
                let dir = app.path().download_dir().ok();
                builder
                    .title("工作台 · Campus Desk")
                    .inner_size(1280.0, 860.0)
                    .min_inner_size(380.0, 600.0)
                    .center()
                    .on_download(move |_webview, event| {
                        if let DownloadEvent::Requested { destination, .. } = event {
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
                        true
                    })
            };

            builder.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("工作台启动失败");
}
