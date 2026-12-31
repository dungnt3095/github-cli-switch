//! Một số khoá trong git config toàn cục, sửa được ở trang Cài đặt.
use serde::Serialize;

use crate::process::{exec, run};
use crate::Result;

/// Chỉ cho sửa những khoá này, giao diện không ghi được khoá tuỳ ý (vd core.sshCommand chạy lệnh).
const KEYS: [&str; 5] = ["user.name", "user.email", "init.defaultBranch", "pull.rebase", "core.autocrlf"];

#[derive(Debug, Serialize)]
pub struct Entry {
    pub key: &'static str,
    /// Rỗng là chưa đặt.
    pub value: String,
}

pub fn list() -> Result<Vec<Entry>> {
    KEYS.iter()
        .map(|&key| {
            let out = exec("git", &["config", "--global", "--get", key], None)?;
            match out.code {
                Some(0) => Ok(Entry { key, value: out.stdout }),
                Some(1) => Ok(Entry { key, value: String::new() }),
                _ => Err(out.stderr),
            }
        })
        .collect()
}

fn check(key: &str, value: &str) -> Result<()> {
    let ok = match key {
        "pull.rebase" => ["true", "false", "merges", "interactive"].contains(&value),
        "core.autocrlf" => ["true", "false", "input"].contains(&value),
        "init.defaultBranch" => exec("git", &["check-ref-format", "--branch", value], None)?.code == Some(0),
        _ => true,
    };
    if !ok || value.starts_with('-') || value.chars().any(char::is_control) {
        return Err(format!("E:errBadConfig|{key}"));
    }
    Ok(())
}

/// Giá trị rỗng là bỏ khoá đi.
pub fn set(key: &str, value: &str) -> Result<()> {
    let value = value.trim();
    if !KEYS.contains(&key) {
        return Err(format!("E:errBadConfig|{key}"));
    }
    if value.is_empty() {
        let out = exec("git", &["config", "--global", "--unset-all", key], None)?;
        // Mã 5: khoá vốn chưa được đặt.
        return if matches!(out.code, Some(0 | 5)) { Ok(()) } else { Err(out.stderr) };
    }
    check(key, value)?;
    run("git", &["config", "--global", "--replace-all", key, value], None)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    // Chỉ thử phần kiểm tra: `set` thật sẽ ghi vào git config của máy đang chạy test.
    #[test]
    fn rejects_unknown_keys_and_bad_values() {
        assert!(set("core.sshCommand", "x").is_err());
        for (key, value) in [("pull.rebase", "yes please"), ("core.autocrlf", "x"), ("user.name", "-x")] {
            assert!(check(key, value).is_err(), "{key} {value}");
        }
        check("init.defaultBranch", "main").unwrap();
        assert!(check("init.defaultBranch", "a..b").is_err());
    }
}
