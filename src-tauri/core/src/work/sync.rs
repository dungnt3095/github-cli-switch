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
        "rebase" => &["pull", "--rebase"],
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
    let done = run("git", &[&helper[..], args].concat(), token);
    // Rebase vướng xung đột thì huỷ, để thư mục trở về như trước khi bấm.
    if done.is_err() && action == "rebase" && succeeds(dir, &["rev-parse", "-q", "--verify", "REBASE_HEAD"])?
    {
        git(dir, &["rebase", "--abort"])?;
    }
    done?;
    Ok(())
}

/// Gộp `name` vào nhánh đang đứng. Xung đột thì huỷ và báo lỗi, không để dở dang.
pub fn merge(dir: &Path, name: &str) -> Result<()> {
    if name.starts_with('-')
        || !succeeds(dir, &["rev-parse", "-q", "--verify", &format!("{name}^{{commit}}")])?
    {
        return Err(format!("E:errBadBranch|{name}"));
    }
    let done = git(dir, &["merge", "--no-edit", name]);
    if done.is_err() && succeeds(dir, &["rev-parse", "-q", "--verify", "MERGE_HEAD"])? {
        git(dir, &["merge", "--abort"])?;
        return Err(format!("E:errMergeConflict|{name}"));
    }
    done?;
    Ok(())
}
