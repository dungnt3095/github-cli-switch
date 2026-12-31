//! Đổi nhánh và đồng bộ với GitHub.
use std::path::Path;

use super::{git, succeeds, text};
use crate::process::run;
use crate::Result;

pub fn switch_branch(dir: &Path, name: &str, create: bool) -> Result<()> {
    let name = name.trim();
    if name.starts_with('-') || !succeeds(dir, &["check-ref-format", "--branch", name])? {
        return Err(format!("E:errBadBranch|{name}"));
    }
    if create {
        git(dir, &["switch", "-c", name])?;
    } else {
        git(dir, &["switch", name])?; // nhánh chỉ có trên origin thì git tự tạo nhánh theo dõi
    }
    Ok(())
}

/// `action` là "fetch", "pull" hoặc "push", chạy bằng token của tài khoản đang chọn.
pub fn sync(dir: &Path, action: &str, token: Option<&str>) -> Result<()> {
    let args: &[&str] = match action {
        "fetch" => &["fetch", "--prune"],
        "pull" => &["pull", "--ff-only"],
        "push" if succeeds(dir, &["rev-parse", "--abbrev-ref", "@{upstream}"])? => &["push"],
        "push" => &["push", "-u", "origin", "HEAD"],
        _ => return Err("E:errBadAction".into()),
    };
    // Bỏ credential helper có sẵn để git dùng đúng token này qua gh.
    let helper = [
        "-C",
        text(dir)?,
        "-c",
        "credential.https://github.com.helper=",
        "-c",
        "credential.https://github.com.helper=!gh auth git-credential",
    ];
    run("git", &[&helper[..], args].concat(), token)?;
    Ok(())
}
