use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Mutex;

use serde::Serialize;
use switch_core::pty::{self, OnData, OnExit, Session};
use switch_core::{accounts, Result};
use tauri::ipc::Channel;
use tauri::{AppHandle, Manager};

use super::{blocking, login::noop_browser};

/// Mỗi tab terminal có tối đa một tiến trình; khoá là id của tab.
#[derive(Default)]
pub struct Running(Mutex<HashMap<String, Session>>);

#[derive(Clone, Serialize)]
#[serde(tag = "type", content = "value", rename_all = "lowercase")]
pub enum RunEvent {
    Data(Vec<u8>),
    Exit(u32),
}

fn with_session(app: &AppHandle, id: &str, f: impl FnOnce(&mut Session) -> Result<()>) -> Result<()> {
    let state = app.state::<Running>();
    let mut sessions = state.0.lock().map_err(|e| e.to_string())?;
    sessions.get_mut(id).map_or(Ok(()), f)
}

fn launch(
    app: &AppHandle,
    id: String,
    on_event: Channel<RunEvent>,
    start: impl FnOnce(OnData, OnExit) -> Result<Session>,
) -> Result<()> {
    let state = app.state::<Running>();
    let mut sessions = state.0.lock().map_err(|e| e.to_string())?;
    if sessions.contains_key(&id) {
        return Err("E:errBusy".into());
    }
    let data = on_event.clone();
    let handle = app.clone();
    let key = id.clone();
    let session = start(
        Box::new(move |bytes| {
            let _ = data.send(RunEvent::Data(bytes));
        }),
        Box::new(move |code| {
            if let Ok(mut sessions) = handle.state::<Running>().0.lock() {
                sessions.remove(&key);
            }
            let _ = on_event.send(RunEvent::Exit(code));
        }),
    )?;
    sessions.insert(id, session);
    Ok(())
}

fn folder_or_home(app: &AppHandle, cwd: Option<String>) -> Result<PathBuf> {
    match cwd.filter(|c| !c.is_empty()) {
        Some(dir) => Ok(PathBuf::from(dir)),
        None => app.path().home_dir().map_err(|e| e.to_string()),
    }
}

/// Chạy lệnh bằng token của `login`; bỏ trống `login` thì gh tự dùng tài khoản đang active.
#[allow(clippy::too_many_arguments)]
#[tauri::command]
pub async fn run_start(
    app: AppHandle,
    argv: Vec<String>,
    cwd: Option<String>,
    login: Option<String>,
    in_app_browser: bool,
    cols: u16,
    rows: u16,
    on_event: Channel<RunEvent>,
) -> Result<()> {
    let cwd = folder_or_home(&app, cwd)?;
    let mut envs = Vec::new();
    if let Some(login) = login {
        envs.push(("GH_TOKEN", blocking(move || accounts::token_for(&login)).await?));
    }
    if in_app_browser {
        envs.push(("GH_BROWSER", noop_browser()?));
    }
    launch(&app, "gh".into(), on_event, |data, exit| {
        pty::start_gh(&argv, &cwd, &envs, (cols, rows), data, exit)
    })
}

#[tauri::command]
pub async fn shell_start(
    app: AppHandle,
    id: String,
    cwd: Option<String>,
    cols: u16,
    rows: u16,
    on_event: Channel<RunEvent>,
) -> Result<()> {
    let cwd = folder_or_home(&app, cwd)?;
    launch(&app, id, on_event, |data, exit| pty::start_shell(&cwd, (cols, rows), data, exit))
}

#[tauri::command]
pub fn run_input(app: AppHandle, id: String, data: String) -> Result<()> {
    with_session(&app, &id, |s| s.input(&data))
}

#[tauri::command]
pub fn run_resize(app: AppHandle, id: String, cols: u16, rows: u16) -> Result<()> {
    with_session(&app, &id, |s| s.resize((cols, rows)))
}

#[tauri::command]
pub fn run_stop(app: AppHandle, id: String) -> Result<()> {
    with_session(&app, &id, |s| s.kill())
}
