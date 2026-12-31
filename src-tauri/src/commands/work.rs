use std::path::PathBuf;

use switch_core::work::{self, WorkStatus};
use switch_core::{accounts, Result};

use super::blocking;

#[tauri::command]
pub async fn work_status(dir: PathBuf) -> Result<WorkStatus> {
    blocking(move || work::status(&dir)).await
}

#[tauri::command]
pub async fn work_diff(dir: PathBuf, path: String, untracked: bool) -> Result<String> {
    blocking(move || work::diff(&dir, &path, untracked)).await
}

#[tauri::command]
pub async fn work_commit(dir: PathBuf, paths: Vec<String>, all: bool, message: String) -> Result<()> {
    blocking(move || work::commit(&dir, &paths, all, &message)).await
}

#[tauri::command]
pub async fn work_switch(dir: PathBuf, name: String, create: bool) -> Result<()> {
    blocking(move || work::switch_branch(&dir, &name, create)).await
}

#[tauri::command]
pub async fn work_sync(dir: PathBuf, action: String, login: Option<String>) -> Result<()> {
    blocking(move || {
        let token = login.as_deref().map(accounts::token_for).transpose()?;
        work::sync(&dir, &action, token.as_deref())
    })
    .await
}
