pub mod accounts;
pub mod files;
pub mod folders;
pub mod history;
pub mod login;
pub mod notes;
pub mod repo_admin;
pub mod settings;
pub mod terminal;
pub mod update;
pub mod work;

use switch_core::Result;

/// gh/git chạy chặn luồng, nên đẩy sang luồng phụ để giao diện không bị đơ.
pub async fn blocking<T: Send + 'static>(f: impl FnOnce() -> Result<T> + Send + 'static) -> Result<T> {
    tauri::async_runtime::spawn_blocking(f).await.map_err(|e| e.to_string())?
}
