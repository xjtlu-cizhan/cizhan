// 桌面版入口；实际逻辑在 lib.rs（手机版也从那里启动）。
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    campus_desk_lib::run()
}
