use switch_core::update::{self, Update};
use switch_core::Result;
use tauri::AppHandle;

use super::blocking;

#[tauri::command]
pub async fn update_check(app: AppHandle) -> Result<Option<Update>> {
    let current = app.package_info().version.to_string();
    blocking(move || update::check(&current)).await
}

/// Cài xong thì đóng app để bản mới thay thế.
#[tauri::command]
pub async fn update_install(app: AppHandle) -> Result<()> {
    blocking(update::install).await?;
    app.exit(0);
    Ok(())
}
