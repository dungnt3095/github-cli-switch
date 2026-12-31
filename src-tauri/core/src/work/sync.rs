//! Đổi nhánh và đồng bộ với GitHub.
use std::path::Path;

use super::{git, push, succeeds, transport, PushPlan};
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
pub fn sync(dir: &Path, full_name: &str, action: &str, token: &str, plan: Option<&PushPlan>) -> Result<()> {
    if action == "push" {
        return push::push(dir, full_name, token, plan);
    }
    if action == "rebase" && rebasing(dir)? {
        return Err("E:errRebaseInProgress".into());
    }
    let remote = crate::local::checked_fetch_target(dir, full_name)?;
    let args: &[&str] = match action {
        "fetch" => &["fetch", "--prune", "--no-recurse-submodules", "--", &remote],
        "pull" => &["pull", "--ff-only", "--no-recurse-submodules", "--", &remote],
        "rebase" => &["pull", "--rebase", "--no-recurse-submodules", "--", &remote],
        _ => return Err("E:errBadAction".into()),
    };
    let rule = transport::rewrite(dir, full_name, &remote, false)?;
    let done = transport::send(dir, &rule, args, token);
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
