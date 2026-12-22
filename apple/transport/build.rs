// The Apple process supplies its own worker queue. Keep the wire format and all
// consent / session checks in the same Rust source as Windows and Android.
use std::{env, fs, path::Path};
fn main() {
    let path = "../../desktop/src-tauri/src/nearby.rs";
    println!("cargo:rerun-if-changed={path}");
    let src = fs::read_to_string(path).unwrap();
    let code = src
        .replace("#[tauri::command]", "")
        .replace("pub async fn", "pub fn")
        .replace("tauri::async_runtime::spawn_blocking(move ||", "(move ||")
        .replace("}).await.map_err(|_| \"接收已中断\")?", "})()")
        .replace("}).await.map_err(|_|\"传输中断\")?", "})()");
    assert!(!code.contains("tauri::") && !code.contains(".await"));
    fs::write(
        Path::new(&env::var("OUT_DIR").unwrap()).join("transport.rs"),
        code,
    )
    .unwrap();
}
