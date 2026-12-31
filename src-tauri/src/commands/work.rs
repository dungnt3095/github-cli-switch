use std::path::PathBuf;

use switch_core::work::{self, Amend, WorkStatus};
use switch_core::{accounts, Result};

use super::blocking;

#[tauri::command]
pub async fn work_status(dir: PathBuf) -> Result<WorkStatus> {
    blocking(move || work::status(&dir)).await
}

#[tauri::command]
pub async fn work_diff(dir: PathBuf, path: String, staged: bool, untracked: bool) -> Result<String> {
    blocking(move || work::diff(&dir, &path, staged, untracked)).await
}

#[tauri::command]
pub async fn work_stage(dir: PathBuf, paths: Vec<String>, staged: bool) -> Result<()> {
    blocking(move || work::stage(&dir, &paths, staged)).await
}

#[tauri::command]
pub async fn work_commit(dir: PathBuf, subject: String, body: String, amend: Option<Amend>) -> Result<()> {
    blocking(move || work::commit(&dir, &subject, &body, amend.as_ref())).await
}

#[tauri::command]
pub async fn work_switch(dir: PathBuf, name: String, create: bool) -> Result<()> {
    blocking(move || work::switch_branch(&dir, &name, create)).await
}

#[tauri::command]
pub async fn work_sync(dir: PathBuf, full_name: String, action: String, login: Option<String>) -> Result<()> {
    blocking(move || {
        let token = login.as_deref().map(accounts::token_for).transpose()?;
        work::sync(&dir, &full_name, &action, token.as_deref())
    })
    .await
}

#[tauri::command]
pub async fn work_merge(dir: PathBuf, name: String) -> Result<()> {
    blocking(move || work::merge(&dir, &name)).await
}
