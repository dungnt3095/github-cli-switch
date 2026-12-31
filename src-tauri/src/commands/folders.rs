use std::path::{Path, PathBuf};

use switch_core::local::{self, LocalStatus};
use switch_core::publish::{self, FolderPreview};
use switch_core::{git, process, Profile, Result};
use tauri::{AppHandle, Manager};
use tauri_plugin_dialog::DialogExt;

use super::blocking;

#[tauri::command]
pub async fn pick_folder(app: AppHandle, title: String, start: Option<String>) -> Result<Option<String>> {
    let mut dialog = app.dialog().file().set_title(title);
    if let Some(start) = start.filter(|s| Path::new(s).is_dir()) {
        dialog = dialog.set_directory(start);
    }
    Ok(dialog.blocking_pick_folder().map(|p| p.to_string()))
}

fn home(app: &AppHandle) -> Result<PathBuf> {
    app.path().home_dir().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn home_dir(app: AppHandle) -> Result<String> {
    Ok(home(&app)?.to_string_lossy().into_owned())
}

/// Ghép thư mục cha với tên thư mục con theo đúng dấu phân cách của hệ điều hành.
#[tauri::command]
pub fn join_path(parent: String, name: String) -> Result<String> {
    if Path::new(&name).file_name() != Some(name.as_ref()) {
        return Err("E:errBadFolderName".into());
    }
    Ok(Path::new(&parent).join(name).to_string_lossy().into_owned())
}

#[tauri::command]
pub fn dir_exists(path: String) -> bool {
    Path::new(&path).is_dir()
}

#[tauri::command]
pub fn open_folder(path: String) -> Result<()> {
    if !Path::new(&path).is_dir() {
        return Err(format!("E:errNoDir|{path}"));
    }
    tauri_plugin_opener::open_path(path, None::<&str>).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn open_vscode(path: String) -> Result<()> {
    process::open_in_vscode(Path::new(&path))
}

#[tauri::command]
pub async fn set_identity(dir: String, profile: Profile) -> Result<()> {
    blocking(move || git::set_repo_identity(Path::new(&dir), &profile)).await
}

#[tauri::command]
pub async fn inspect_repo(app: AppHandle, dir: String, full_name: String) -> Result<LocalStatus> {
    let home = home(&app)?;
    blocking(move || local::inspect(Path::new(&dir), &full_name, &home)).await
}

#[tauri::command]
pub async fn trash_repo(app: AppHandle, dir: String, full_name: String) -> Result<()> {
    let home = home(&app)?;
    blocking(move || local::trash(Path::new(&dir), &full_name, &home)).await
}

#[tauri::command]
pub async fn check_clone(dir: String, full_name: String) -> Result<()> {
    blocking(move || local::check_clone(Path::new(&dir), &full_name)).await
}

#[tauri::command]
pub async fn inspect_folder(app: AppHandle, dir: String) -> Result<FolderPreview> {
    let home = home(&app)?;
    blocking(move || publish::inspect(Path::new(&dir), &home)).await
}

#[tauri::command]
pub async fn prepare_folder(
    app: AppHandle,
    dir: String,
    profile: Option<Profile>,
    accepted: Vec<String>,
) -> Result<()> {
    let home = home(&app)?;
    blocking(move || publish::prepare(Path::new(&dir), &home, profile.as_ref(), &accepted)).await
}
