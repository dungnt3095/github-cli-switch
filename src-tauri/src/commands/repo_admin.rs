//! Trang Quản lý repo.
use serde_json::{Map, Value};
use switch_core::repo_admin::actions::{self, Values};
use switch_core::repo_admin::local::{self, LocalSettings};
use switch_core::repo_admin::people::{self, Person};
use switch_core::repo_admin::read::{self, Read};
use switch_core::repo_admin::write::{self, Write};
use switch_core::repo_admin::{self, Info};
use switch_core::Result;

use super::blocking;

#[tauri::command]
pub async fn admin_info(repo: String, login: String) -> Result<Info> {
    blocking(move || repo_admin::info(&repo, &login)).await
}

#[tauri::command]
pub async fn admin_update(repo: String, login: String, patch: Map<String, Value>) -> Result<()> {
    blocking(move || repo_admin::update(&repo, &login, patch)).await
}

#[tauri::command]
pub async fn admin_transfer(repo: String, login: String, owner: String, typed: String) -> Result<()> {
    blocking(move || repo_admin::transfer(&repo, &login, &owner, &typed)).await
}

#[tauri::command]
pub async fn admin_delete(repo: String, login: String, typed: String) -> Result<()> {
    blocking(move || repo_admin::delete(&repo, &login, &typed)).await
}

#[tauri::command]
pub async fn admin_people(repo: String, login: String) -> Result<Vec<Person>> {
    blocking(move || people::people(&repo, &login)).await
}

#[tauri::command]
pub async fn admin_invite(repo: String, login: String, user: String, role: String) -> Result<()> {
    blocking(move || people::invite(&repo, &login, &user, &role)).await
}

#[tauri::command]
pub async fn admin_uninvite(
    repo: String,
    login: String,
    user: String,
    invitation: Option<u64>,
) -> Result<()> {
    blocking(move || people::uninvite(&repo, &login, &user, invitation)).await
}

#[tauri::command]
pub async fn admin_environments(repo: String, login: String) -> Result<Vec<String>> {
    blocking(move || actions::environments(&repo, &login)).await
}

/// `keep` là tạo, không thì xoá.
#[tauri::command]
pub async fn admin_environment(repo: String, login: String, env: String, keep: bool) -> Result<()> {
    blocking(move || actions::set_environment(&repo, &login, &env, keep)).await
}

#[tauri::command]
pub async fn admin_values(repo: String, login: String, env: Option<String>) -> Result<Values> {
    blocking(move || actions::values(&repo, &login, env.as_deref())).await
}

#[tauri::command]
pub async fn admin_value_set(
    repo: String,
    login: String,
    env: Option<String>,
    secret: bool,
    name: String,
    value: String,
) -> Result<()> {
    blocking(move || actions::set_value(&repo, &login, env.as_deref(), secret, &name, &value)).await
}

#[tauri::command]
pub async fn admin_value_delete(
    repo: String,
    login: String,
    env: Option<String>,
    secret: bool,
    name: String,
) -> Result<()> {
    blocking(move || actions::delete_value(&repo, &login, env.as_deref(), secret, &name)).await
}

#[tauri::command]
pub async fn admin_read(repo: String, login: String, what: Read) -> Result<Value> {
    blocking(move || read::read(&repo, &login, what)).await
}

#[tauri::command]
pub async fn admin_write(repo: String, login: String, change: Write) -> Result<()> {
    blocking(move || write::write(&repo, &login, change)).await
}

#[tauri::command]
pub async fn admin_local(dir: String) -> Result<LocalSettings> {
    blocking(move || local::settings(dir.as_ref())).await
}
