use std::path::PathBuf;

use switch_core::gh_list::{self, Item};
use switch_core::gh_run::{self, Job};
use switch_core::history::{self, Commit, Refs};
use switch_core::work::Change;
use switch_core::Result;

use super::blocking;

#[tauri::command]
pub async fn history_log(dir: PathBuf, revision: String) -> Result<Vec<Commit>> {
    blocking(move || history::log(&dir, &revision)).await
}

#[tauri::command]
pub async fn commit_files(dir: PathBuf, hash: String) -> Result<Vec<Change>> {
    blocking(move || history::commit_files(&dir, &hash)).await
}

#[tauri::command]
pub async fn commit_diff(dir: PathBuf, hash: String, path: String) -> Result<String> {
    blocking(move || history::commit_diff(&dir, &hash, &path)).await
}

#[tauri::command]
pub async fn repo_refs(dir: PathBuf) -> Result<Refs> {
    blocking(move || history::refs(&dir)).await
}

#[tauri::command]
pub async fn repo_stash(dir: PathBuf, action: String, index: u32, message: String) -> Result<()> {
    blocking(move || history::stash(&dir, &action, index, &message)).await
}

#[tauri::command]
pub async fn repo_tag(dir: PathBuf, name: String, delete: bool) -> Result<()> {
    blocking(move || history::tag(&dir, &name, delete)).await
}

#[tauri::command]
pub async fn gh_items(kind: String, repo: String, login: String) -> Result<Vec<Item>> {
    blocking(move || gh_list::list(&kind, &repo, &login)).await
}

#[tauri::command]
pub async fn gh_jobs(repo: String, id: u64, login: String) -> Result<Vec<Job>> {
    blocking(move || gh_run::jobs(&repo, id, &login)).await
}
