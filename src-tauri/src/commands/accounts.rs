use std::path::PathBuf;

use switch_core::{accounts, profiles, repos as core_repos, Profile, Repo, Result, State};
use tauri::{AppHandle, Manager};

use super::blocking;

fn profiles_path(app: &AppHandle) -> Result<PathBuf> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    Ok(dir.join("profiles.json"))
}

#[tauri::command]
pub async fn state(app: AppHandle) -> Result<State> {
    let path = profiles_path(&app)?;
    blocking(move || switch_core::state(&path)).await
}

#[tauri::command]
pub async fn suggest(login: String) -> Result<Profile> {
    blocking(move || accounts::suggest_profile(&login)).await
}

#[tauri::command]
pub async fn save(app: AppHandle, login: String, profile: Profile) -> Result<()> {
    profiles::save(&profiles_path(&app)?, &login, &profile)
}

#[tauri::command]
pub async fn switch(app: AppHandle, login: String, profile: Profile) -> Result<()> {
    let path = profiles_path(&app)?;
    blocking(move || {
        profiles::save(&path, &login, &profile)?;
        accounts::switch(&login, &profile)
    })
    .await
}

#[tauri::command]
pub async fn remove_account(app: AppHandle, login: String) -> Result<()> {
    let path = profiles_path(&app)?;
    blocking(move || {
        accounts::logout(&login)?;
        profiles::remove(&path, &login)
    })
    .await
}

#[tauri::command]
pub async fn repos(login: String) -> Result<Vec<Repo>> {
    blocking(move || core_repos::list(&login)).await
}
