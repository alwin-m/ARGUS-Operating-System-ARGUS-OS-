#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;
mod fs_ops;
mod sys_info;
mod wallpaper;
mod wsl;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            db::load_preferences,
            db::save_preferences,
            sys_info::firefox_status,
            sys_info::launch_firefox,
            wsl::detect_wsl,
            wsl::open_wsl_terminal,
            fs_ops::open_host_files,
            fs_ops::open_linux_home,
            fs_ops::open_external_url
        ])
        .run(tauri::generate_context!())
        .expect("error while running ARGUS OS");
}
