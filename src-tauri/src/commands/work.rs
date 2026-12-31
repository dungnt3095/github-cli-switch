use std::path::PathBuf;

use switch_core::work::{self, Amend, PushPlan, WorkStatus};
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
pub async fn work_prepare_push(
    dir: PathBuf,
    full_name: String,
    login: String,
    branch: String,
) -> Result<PushPlan> {
    blocking(move || work::prepare_push(&dir, &full_name, &login, &branch)).await
}

#[tauri::command]
pub async fn work_sync(
    dir: PathBuf,
    full_name: String,
    action: String,
    login: String,
    plan: Option<PushPlan>,
) -> Result<()> {
    blocking(move || {
        let token = accounts::token_for(&login)?;
        work::sync(&dir, &full_name, &action, &token, plan.as_ref())
    })
    .await
}

#[tauri::command]
pub async fn work_merge(dir: PathBuf, name: String) -> Result<()> {
    blocking(move || work::merge(&dir, &name)).await
}
