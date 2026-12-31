use std::path::PathBuf;

use switch_core::notes::{self, Note};
use switch_core::Result;

use super::blocking;

#[tauri::command]
pub async fn notes_list(dir: PathBuf) -> Result<Vec<Note>> {
    blocking(move || notes::list(&dir)).await
}

#[tauri::command]
pub async fn notes_read(dir: PathBuf, name: String) -> Result<String> {
    blocking(move || notes::read(&dir, &name)).await
}

#[tauri::command]
pub async fn notes_save(dir: PathBuf, name: String, content: String, expected: Option<String>) -> Result<()> {
    blocking(move || notes::save(&dir, &name, &content, expected.as_deref())).await
}

#[tauri::command]
pub async fn notes_remove(dir: PathBuf, name: String) -> Result<()> {
    blocking(move || notes::remove(&dir, &name)).await
}
