use std::path::PathBuf;

use switch_core::files::{self, FileContent};
use switch_core::Result;

use super::blocking;

#[tauri::command]
pub async fn files_list(dir: PathBuf) -> Result<Vec<String>> {
    blocking(move || files::list(&dir)).await
}

#[tauri::command]
pub async fn files_read(dir: PathBuf, path: String) -> Result<FileContent> {
    blocking(move || files::read(&dir, &path)).await
}
