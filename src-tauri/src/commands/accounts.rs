use std::path::PathBuf;
use std::sync::Mutex;

use switch_core::user;
use switch_core::{accounts, profiles, repos as core_repos, Profile, Repo, Result, State};
use tauri::{AppHandle, Manager};

use super::blocking;

// Các lệnh chuyển thủ công và tự động cùng sửa hồ sơ, tài khoản gh và danh tính Git toàn cục.
async fn with_accounts<T: Send + 'static>(f: impl FnOnce() -> Result<T> + Send + 'static) -> Result<T> {
    static LOCK: Mutex<()> = Mutex::new(());
    blocking(move || {
        let _guard = LOCK.lock().unwrap_or_else(|e| e.into_inner());
        f()
    })
    .await
}

fn profiles_path(app: &AppHandle) -> Result<PathBuf> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    Ok(dir.join("profiles.json"))
}

#[tauri::command]
pub async fn state(app: AppHandle) -> Result<State> {
    let path = profiles_path(&app)?;
    with_accounts(move || switch_core::state(&path)).await
}

#[tauri::command]
pub async fn suggest(login: String) -> Result<Profile> {
    blocking(move || accounts::suggest_profile(&login)).await
}

#[tauri::command]
pub async fn save(app: AppHandle, login: String, profile: Profile) -> Result<()> {
    let path = profiles_path(&app)?;
    with_accounts(move || profiles::save(&path, &login, &profile)).await
}

#[tauri::command]
pub async fn switch(app: AppHandle, login: String, profile: Profile) -> Result<()> {
    let path = profiles_path(&app)?;
    with_accounts(move || {
        profiles::save(&path, &login, &profile)?;
        accounts::switch(&login, &profile)
    })
    .await
}

#[tauri::command]
pub async fn remove_account(app: AppHandle, login: String) -> Result<()> {
    let path = profiles_path(&app)?;
    with_accounts(move || {
        accounts::logout(&login)?;
        profiles::remove(&path, &login)
    })
    .await
}

#[tauri::command]
pub async fn repos(login: String) -> Result<Vec<Repo>> {
    blocking(move || core_repos::list(&login)).await
}

#[tauri::command]
pub async fn user_read(login: String, what: user::Read) -> Result<serde_json::Value> {
    blocking(move || user::read(&login, what)).await
}

#[tauri::command]
pub async fn user_write(login: String, change: user::Write) -> Result<()> {
    blocking(move || user::write(&login, change)).await
}

/// Đưa token thẳng vào clipboard, không đi qua giao diện.
#[tauri::command]
pub async fn copy_token(app: tauri::AppHandle, login: String) -> Result<()> {
    let token = blocking(move || switch_core::accounts::token_for(&login)).await?;
    tauri_plugin_clipboard_manager::ClipboardExt::clipboard(&app).write_text(token).map_err(|e| e.to_string())
}
