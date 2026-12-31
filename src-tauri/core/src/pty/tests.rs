use std::sync::mpsc;
use std::time::Duration;

use super::*;

/// Trả về (callback, hàm đợi kết thúc và lấy toàn bộ đầu ra).
fn channels() -> (OnData, OnExit, impl FnOnce() -> (u32, String)) {
    let (data_tx, data_rx) = mpsc::channel();
    let (exit_tx, exit_rx) = mpsc::channel();
    let wait = move || {
        let code = exit_rx.recv_timeout(Duration::from_secs(20)).unwrap();
        let bytes: Vec<u8> = data_rx.try_iter().flatten().collect();
        (code, String::from_utf8_lossy(&bytes).into_owned())
    };
    let on_data: OnData = Box::new(move |d| data_tx.send(d).unwrap_or(()));
    let on_exit: OnExit = Box::new(move |code| exit_tx.send(code).unwrap());
    (on_data, on_exit, wait)
}

fn gh(args: &[&str]) -> (u32, String) {
    let argv: Vec<String> = args.iter().map(|s| s.to_string()).collect();
    let (data, exit, wait) = channels();
    let _session = start_gh(&argv, &std::env::temp_dir(), &[], (80, 24), data, exit).unwrap();
    wait()
}

#[test]
#[cfg_attr(windows, ignore)]
fn runs_gh_and_reports_output_and_exit_code() {
    let (code, out) = gh(&["gh", "--version"]);
    assert_eq!(code, 0);
    assert!(out.contains("gh version"), "{out}");
    assert_ne!(gh(&["gh", "khong-co-lenh-nay"]).0, 0);
}

#[test]
#[cfg_attr(windows, ignore)]
fn shell_opens_in_the_given_folder_and_takes_commands() {
    let dir = std::env::temp_dir().join(format!("switch-core-shell-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let (data, exit, wait) = channels();
    let mut session = start_shell(&dir, (200, 24), data, exit).unwrap();
    session.input("pwd -P; exit 3\r").unwrap();
    let (code, out) = wait();
    assert_eq!(code, 3);
    assert!(out.contains(dir.file_name().unwrap().to_str().unwrap()), "{out}");
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn refuses_other_programs() {
    assert!(check_argv(&["sh".to_string()]).is_err());
    assert!(check_argv(&[]).is_err());
}
