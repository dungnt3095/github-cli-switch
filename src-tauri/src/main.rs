// Không mở cửa sổ console trên Windows ở bản release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;

use commands::{
    accounts, files, folders, history, login, notes, repo_admin, settings, terminal, update, work,
};
use tauri::Manager;

fn main() {
    // gh gọi lại chính app làm "trình duyệt" khi trang đăng nhập đã mở trong app.
    if std::env::args().any(|a| a == login::NOOP_BROWSER) {
        return;
    }
    // App mở từ Finder chỉ có PATH tối thiểu, thiếu gh của Homebrew và lệnh `code`.
    #[cfg(target_os = "macos")]
    std::env::set_var(
        "PATH",
        format!(
            "/opt/homebrew/bin:/usr/local/bin:{}:/Applications/Visual Studio Code.app/Contents/Resources/app/bin",
            std::env::var("PATH").unwrap_or_default()
        ),
    );
    tauri::Builder::default()
        // Phải đăng ký đầu tiên: mở lần hai thì chỉ đưa cửa sổ cũ lên.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(terminal::Running::default())
        .invoke_handler(tauri::generate_handler![
            accounts::state,
            accounts::suggest,
            accounts::save,
            accounts::switch,
            accounts::remove_account,
            accounts::repos,
            accounts::user_read,
            accounts::user_write,
            accounts::copy_token,
            terminal::run_start,
            terminal::shell_start,
            terminal::run_input,
            terminal::run_resize,
            terminal::run_stop,
            folders::pick_folder,
            folders::home_dir,
            folders::join_path,
            folders::dir_exists,
            folders::open_folder,
            folders::open_vscode,
            folders::set_identity,
            folders::inspect_repo,
            folders::trash_repo,
            folders::inspect_folder,
            folders::check_clone,
            folders::prepare_folder,
            work::work_status,
            work::work_diff,
            work::work_stage,
            history::history_log,
            history::commit_files,
            history::commit_diff,
            history::repo_refs,
            history::repo_stash,
            history::repo_tag,
            history::gh_items,
            history::gh_jobs,
            work::work_commit,
            work::work_switch,
            work::work_prepare_push,
            work::work_sync,
            work::work_merge,
            files::files_list,
            files::files_read,
            repo_admin::admin_info,
            repo_admin::admin_update,
            repo_admin::admin_transfer,
            repo_admin::admin_delete,
            repo_admin::admin_people,
            repo_admin::admin_invite,
            repo_admin::admin_uninvite,
            repo_admin::admin_environments,
            repo_admin::admin_environment,
            repo_admin::admin_values,
            repo_admin::admin_value_set,
            repo_admin::admin_value_delete,
            repo_admin::admin_read,
            repo_admin::admin_write,
            repo_admin::admin_local,
            settings::config_list,
            settings::config_set,
            settings::open_gitconfig,
            settings::ssh_list,
            settings::ssh_create,
            settings::ssh_remove,
            settings::tool_versions,
            settings::account_info,
            settings::set_credential_helper,
            notes::notes_list,
            notes::notes_read,
            notes::notes_save,
            notes::notes_remove,
            update::update_check,
            update::update_install,
            login::open_login,
            login::close_login,
            login::copy,
            login::open,
        ])
        .run(tauri::generate_context!())
        .expect("failed to start the app");
}
