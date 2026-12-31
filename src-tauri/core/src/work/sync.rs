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

/// Git để lại một trong hai thư mục này khi rebase chưa xong.
fn rebasing(dir: &Path) -> Result<bool> {
    for name in ["rebase-merge", "rebase-apply"] {
        let path = git(dir, &["rev-parse", "--git-path", name])?;
        if dir.join(path.trim()).is_dir() {
            return Ok(true);
        }
    }
    Ok(false)
}

/// `action` là "fetch", "pull" hoặc "push", chạy bằng token của tài khoản đang chọn.
pub fn sync(dir: &Path, full_name: &str, action: &str, token: Option<&str>) -> Result<()> {
    let remote;
    let args: &[&str] = match action {
        "fetch" => &["fetch", "--prune"],
        "pull" => &["pull", "--ff-only"],
        "rebase" => &["pull", "--rebase"],
        "push" => {
            // Cấu hình có thể đổi sau khi chọn thư mục. Chỉ đẩy qua remote vừa kiểm tra.
            remote = crate::local::checked_push_target(dir, full_name)?;
            if succeeds(dir, &["rev-parse", "--abbrev-ref", "@{upstream}"])? {
                &["push", "--", &remote]
            } else {
                &["push", "-u", "origin", "HEAD"]
            }
        }
        _ => return Err("E:errBadAction".into()),
    };
    // Đang rebase dở (làm ở terminal) thì không đụng vào, kẻo huỷ mất phần đã sửa.
    if action == "rebase" && rebasing(dir)? {
        return Err("E:errRebaseInProgress".into());
    }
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
    if done.is_err() && action == "rebase" && rebasing(dir)? {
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
    // Chỉ được huỷ lần gộp do chính app bắt đầu.
    if succeeds(dir, &["rev-parse", "-q", "--verify", "MERGE_HEAD"])? {
        return Err("E:errMergeInProgress".into());
    }
    let done = git(dir, &["merge", "--no-edit", name]);
    if done.is_err() && succeeds(dir, &["rev-parse", "-q", "--verify", "MERGE_HEAD"])? {
        git(dir, &["merge", "--abort"])?;
        return Err(format!("E:errMergeConflict|{name}"));
    }
    done?;
    Ok(())
}
