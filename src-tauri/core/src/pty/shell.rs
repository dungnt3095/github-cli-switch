//! Shell để người dùng gõ lệnh.
use std::path::Path;

use super::{start, OnData, OnExit, Session};
use crate::Result;

/// Git Bash trên Windows (không có thì PowerShell), shell của máy trên Linux.
fn shell() -> (String, Vec<String>) {
    #[cfg(windows)]
    {
        for (var, sub) in [("ProgramFiles", "Git"), ("LOCALAPPDATA", "Programs\\Git")] {
            if let Some(base) = std::env::var_os(var) {
                let bash = Path::new(&base).join(sub).join("bin\\bash.exe");
                if bash.is_file() {
                    let args = vec!["--login".into(), "-i".into()];
                    return (bash.to_string_lossy().into_owned(), args);
                }
            }
        }
        ("powershell.exe".into(), vec![])
    }
    #[cfg(not(windows))]
    {
        let program = std::env::var("SHELL")
            .ok()
            .filter(|s| Path::new(s).is_file())
            .unwrap_or_else(|| "/bin/bash".into());
        let flag = if cfg!(target_os = "macos") { "-il" } else { "-i" };
        (program, vec![flag.into()])
    }
}

pub fn start_shell(cwd: &Path, size: (u16, u16), on_data: OnData, on_exit: OnExit) -> Result<Session> {
    let (program, args) = shell();
    // CHERE_INVOKING: Git Bash đứng ở thư mục được mở thay vì nhảy về HOME.
    let envs = [("CHERE_INVOKING", "1".to_string())];
    start(&program, &args, cwd, &envs, size, on_data, on_exit)
}
