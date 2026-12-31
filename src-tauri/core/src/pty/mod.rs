//! Chạy lệnh trong terminal giả (PTY) để lệnh nào hỏi lại vẫn trả lời được.
mod shell;
#[cfg(test)]
mod tests;

use std::io::{Read, Write};
use std::path::Path;
use std::thread;
use std::time::Duration;

use portable_pty::{native_pty_system, ChildKiller, CommandBuilder, MasterPty, PtySize};

use crate::process::find_program;
use crate::Result;

pub use shell::start_shell;

pub type OnData = Box<dyn FnMut(Vec<u8>) + Send>;
pub type OnExit = Box<dyn FnOnce(u32) + Send>;

pub struct Session {
    writer: Box<dyn Write + Send>,
    master: Box<dyn MasterPty + Send>,
    killer: Box<dyn ChildKiller + Send + Sync>,
}

fn pty_size((cols, rows): (u16, u16)) -> PtySize {
    PtySize { cols, rows, pixel_width: 0, pixel_height: 0 }
}

impl Session {
    pub fn input(&mut self, data: &str) -> Result<()> {
        self.writer.write_all(data.as_bytes()).map_err(|e| e.to_string())
    }

    pub fn resize(&self, size: (u16, u16)) -> Result<()> {
        self.master.resize(pty_size(size)).map_err(|e| e.to_string())
    }

    pub fn kill(&mut self) -> Result<()> {
        self.killer.kill().map_err(|e| e.to_string())
    }
}

/// Lệnh bấm trong app chỉ được là gh, không chạy qua shell.
pub fn check_argv(argv: &[String]) -> Result<()> {
    match argv.first() {
        Some(program) if program == "gh" => Ok(()),
        _ => Err("E:errGhOnly".into()),
    }
}

/// Chạy `gh ...`. `envs` là biến môi trường thêm vào (token, trình duyệt).
pub fn start_gh(
    argv: &[String],
    cwd: &Path,
    envs: &[(&str, String)],
    size: (u16, u16),
    on_data: OnData,
    on_exit: OnExit,
) -> Result<Session> {
    check_argv(argv)?;
    let mut all = vec![("GH_PAGER", "cat".to_string()), ("GIT_PAGER", "cat".to_string())];
    all.extend_from_slice(envs);
    start(&find_program("gh"), &argv[1..], cwd, &all, size, on_data, on_exit)
}

fn start(
    program: &str,
    args: &[String],
    cwd: &Path,
    envs: &[(&str, String)],
    size: (u16, u16),
    mut on_data: OnData,
    on_exit: OnExit,
) -> Result<Session> {
    if !cwd.is_dir() {
        return Err(format!("E:errNoDir|{}", cwd.display()));
    }
    let pair = native_pty_system().openpty(pty_size(size)).map_err(|e| e.to_string())?;

    let mut cmd = CommandBuilder::new(program);
    cmd.args(args);
    cmd.cwd(cwd);
    cmd.env("TERM", "xterm-256color");
    cmd.env_remove("GH_TOKEN");
    cmd.env_remove("GITHUB_TOKEN");
    for (key, value) in envs {
        cmd.env(key, value);
    }

    let mut child = pair.slave.spawn_command(cmd).map_err(|e| e.to_string())?;
    drop(pair.slave);
    let mut reader = pair.master.try_clone_reader().map_err(|e| e.to_string())?;
    let writer = pair.master.take_writer().map_err(|e| e.to_string())?;
    let killer = child.clone_killer();

    let output = thread::spawn(move || {
        let mut buffer = [0u8; 4096];
        while let Ok(n) = reader.read(&mut buffer) {
            if n == 0 {
                break;
            }
            on_data(buffer[..n].to_vec());
        }
    });
    thread::spawn(move || {
        let code = child.wait().map(|s| s.exit_code()).unwrap_or(1);
        // Đợi đọc nốt đầu ra, nhưng không đợi mãi: tiến trình con (vd trình duyệt) có thể còn giữ PTY.
        for _ in 0..50 {
            if output.is_finished() {
                break;
            }
            thread::sleep(Duration::from_millis(20));
        }
        on_exit(code);
    });

    Ok(Session { writer, master: pair.master, killer })
}
