//! Chạy chương trình trực tiếp (không qua shell) nên giống nhau trên Linux và Windows.
use std::io::{ErrorKind, Write};
use std::path::Path;
use std::process::{Command, Stdio};

use crate::Result;

pub struct Output {
    pub code: Option<i32>,
    pub stdout: String,
    pub stderr: String,
}

/// Trên Windows, git/gh vừa được bộ cài thêm vào có thể chưa có trong PATH của app;
/// VS Code thì là file `code.cmd`.
pub fn find_program(name: &str) -> String {
    #[cfg(windows)]
    {
        let (file, var, relative) = match name {
            "gh" => ("gh.exe", "ProgramFiles", "GitHub CLI\\gh.exe"),
            "git" => ("git.exe", "ProgramFiles", "Git\\cmd\\git.exe"),
            "code" => ("code.cmd", "LOCALAPPDATA", "Programs\\Microsoft VS Code\\bin\\code.cmd"),
            _ => return name.into(),
        };
        let in_path = std::env::var_os("PATH")
            .is_some_and(|path| std::env::split_paths(&path).any(|dir| dir.join(file).is_file()));
        if let (false, Some(base)) = (in_path, std::env::var_os(var)) {
            let full = Path::new(&base).join(relative);
            if full.is_file() {
                return full.to_string_lossy().into_owned();
            }
        }
        file.into()
    }
    #[cfg(not(windows))]
    name.into()
}

fn command(program: &str, args: &[&str], token: Option<&str>) -> Command {
    let mut cmd = Command::new(find_program(program));
    cmd.args(args);
    // GH_TOKEN/GITHUB_TOKEN trong môi trường sẽ đè lên tài khoản đã chọn, nên bỏ đi.
    cmd.env_remove("GH_TOKEN").env_remove("GITHUB_TOKEN");
    // Không có terminal để hỏi mật khẩu, nên git phải báo lỗi thay vì treo.
    cmd.env("GIT_TERMINAL_PROMPT", "0");
    if let Some(token) = token {
        cmd.env("GH_TOKEN", token);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW: không nháy cửa sổ console
    }
    cmd
}

fn launch_error(program: &str, error: std::io::Error) -> String {
    match error.kind() {
        ErrorKind::NotFound => format!("E:errNotFound|{program}"),
        _ => error.to_string(),
    }
}

pub fn exec(program: &str, args: &[&str], token: Option<&str>) -> Result<Output> {
    let out = command(program, args, token).output().map_err(|e| launch_error(program, e))?;
    Ok(Output {
        code: out.status.code(),
        stdout: String::from_utf8_lossy(&out.stdout).trim().to_string(),
        stderr: String::from_utf8_lossy(&out.stderr).trim().to_string(),
    })
}

pub fn run(program: &str, args: &[&str], token: Option<&str>) -> Result<String> {
    let out = exec(program, args, token)?;
    if out.code == Some(0) {
        Ok(out.stdout)
    } else {
        Err(out.stderr)
    }
}

/// Như `run` nhưng đưa dữ liệu qua stdin: giá trị bí mật không lộ trên dòng lệnh.
pub fn run_input(program: &str, args: &[&str], token: Option<&str>, input: &str) -> Result<Output> {
    let mut child = command(program, args, token)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| launch_error(program, e))?;
    if let Some(mut stdin) = child.stdin.take() {
        // Chương trình thoát sớm thì ghi lỗi; lý do thật nằm ở stderr của nó.
        let _ = stdin.write_all(input.as_bytes());
    }
    let out = child.wait_with_output().map_err(|e| e.to_string())?;
    Ok(Output {
        code: out.status.code(),
        stdout: String::from_utf8_lossy(&out.stdout).trim().to_string(),
        stderr: String::from_utf8_lossy(&out.stderr).trim().to_string(),
    })
}

pub fn open_in_vscode(dir: &Path) -> Result<()> {
    if !dir.is_dir() {
        return Err(format!("E:errNoDir|{}", dir.display()));
    }
    let mut cmd = command("code", &[], None);
    // Có biến này (khi app mở từ terminal của VS Code) thì `code` không bật cửa sổ.
    cmd.arg(dir).env_remove("ELECTRON_RUN_AS_NODE");
    let mut child = cmd.spawn().map_err(|e| launch_error("code", e))?;
    std::thread::spawn(move || child.wait());
    Ok(())
}
