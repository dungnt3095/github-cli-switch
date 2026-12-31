//! Trang Cài đặt: git config, khoá SSH, phiên bản công cụ.
use std::path::PathBuf;

use switch_core::account_info::{self, AccountInfo};
use switch_core::gitconfig::{self, Entry};
use switch_core::ssh::{self, SshKey};
use switch_core::{process, Result};
use tauri::{AppHandle, Manager};

use super::blocking;

fn home(app: &AppHandle) -> Result<PathBuf> {
    app.path().home_dir().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn config_list() -> Result<Vec<Entry>> {
    blocking(gitconfig::list).await
}

#[tauri::command]
pub async fn config_set(key: String, value: String) -> Result<()> {
    blocking(move || gitconfig::set(&key, &value)).await
}

/// Mở file git config toàn cục bằng trình soạn thảo mặc định của máy.
#[tauri::command]
pub fn open_gitconfig(app: AppHandle) -> Result<()> {
    let home = home(&app)?;
    let path = [home.join(".gitconfig"), home.join(".config/git/config")]
        .into_iter()
        .find(|path| path.is_file())
        .ok_or_else(|| format!("E:errNoDir|{}", home.join(".gitconfig").display()))?;
    tauri_plugin_opener::open_path(path, None::<&str>).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn ssh_list(app: AppHandle) -> Result<Vec<SshKey>> {
    let home = home(&app)?;
    blocking(move || ssh::list(&home)).await
}

#[tauri::command]
pub async fn ssh_create(app: AppHandle, name: String, comment: String, passphrase: String) -> Result<()> {
    let home = home(&app)?;
    blocking(move || ssh::create(&home, &name, &comment, &passphrase)).await
}

#[tauri::command]
pub async fn ssh_remove(app: AppHandle, name: String) -> Result<()> {
    let home = home(&app)?;
    blocking(move || ssh::remove(&home, &name)).await
}

/// Dòng đầu của `git --version` và `gh --version`; chưa cài thì để rỗng.
#[tauri::command]
pub async fn tool_versions() -> Result<[String; 2]> {
    blocking(|| {
        let first = |tool| {
            let out = process::run(tool, &["--version"], None).unwrap_or_default();
            out.lines().next().unwrap_or_default().to_string()
        };
        Ok([first("git"), first("gh")])
    })
    .await
}

#[tauri::command]
pub async fn account_info(login: String) -> Result<AccountInfo> {
    blocking(move || account_info::info(&login)).await
}

#[tauri::command]
pub async fn set_credential_helper(on: bool) -> Result<()> {
    blocking(move || account_info::set_helper(on)).await
}
