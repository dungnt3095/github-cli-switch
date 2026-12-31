//! Đăng nhập trong app, cùng hai việc liên quan: copy mã và mở link ngoài.
use switch_core::Result;
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_clipboard_manager::ClipboardExt;

pub const NOOP_BROWSER: &str = "--noop-browser";
const LOGIN_WINDOW: &str = "github-login";

/// Giá trị GH_BROWSER không làm gì. gh tách chuỗi theo kiểu shell nên dùng "/" cho cả đường dẫn Windows.
pub fn noop_browser() -> Result<String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let exe = exe.to_string_lossy().replace('\\', "/");
    Ok(format!("\"{exe}\" {NOOP_BROWSER}"))
}

/// Cửa sổ đăng nhập GitHub. Ẩn danh để mỗi lần đăng nhập không dính tài khoản trước.
/// Cửa sổ này không nằm trong capability nào nên trang web không gọi được lệnh của app.
#[tauri::command]
pub async fn open_login(app: AppHandle, title: String) -> Result<()> {
    close_login(app.clone())?;
    let url = "https://github.com/login/device".parse().map_err(|_| "invalid URL")?;
    WebviewWindowBuilder::new(&app, LOGIN_WINDOW, WebviewUrl::External(url))
        .title(title)
        .inner_size(560.0, 760.0)
        .incognito(true)
        .on_navigation(|url| url.scheme() == "https")
        .build()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn close_login(app: AppHandle) -> Result<()> {
    match app.get_webview_window(LOGIN_WINDOW) {
        Some(window) => window.destroy().map_err(|e| e.to_string()),
        None => Ok(()),
    }
}

#[tauri::command]
pub fn copy(app: AppHandle, text: String) -> Result<()> {
    app.clipboard().write_text(text).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn open(url: String) -> Result<()> {
    if !url.starts_with("https://github.com/") {
        return Err("E:errGithubOnly".into());
    }
    tauri_plugin_opener::open_url(url, None::<&str>).map_err(|e| e.to_string())
}
