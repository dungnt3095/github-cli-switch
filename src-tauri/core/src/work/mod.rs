//! Làm việc với một bản clone: xem thay đổi, xem diff, commit.
#[cfg(test)]
mod merge_tests;
mod push;
mod status;
mod sync;
#[cfg(test)]
mod tests;
mod transport;

use std::path::Path;

pub use push::{prepare_push, PushPlan};
pub use status::{status, Change, WorkStatus};
pub use sync::{merge, switch_branch, sync};

use crate::process::{exec, run};
use crate::Result;

pub(crate) const MAX_DIFF: usize = 200_000;

fn text(dir: &Path) -> Result<&str> {
    dir.to_str().ok_or_else(|| "E:errBadPath".into())
}

/// Chạy git trong `dir`, tên file được hiểu đúng nghĩa đen (không phải mẫu glob).
pub(crate) fn git(dir: &Path, args: &[&str]) -> Result<String> {
    run("git", &[&["-C", text(dir)?, "--literal-pathspecs"], args].concat(), None)
}

fn succeeds(dir: &Path, args: &[&str]) -> Result<bool> {
    Ok(exec("git", &[&["-C", text(dir)?], args].concat(), None)?.code == Some(0))
}

pub fn diff(dir: &Path, path: &str, staged: bool, untracked: bool) -> Result<String> {
    let out = if untracked {
        // --no-index trả mã 1 khi có khác biệt, nên không dùng `run`.
        let args = ["-C", text(dir)?, "diff", "--no-index", "--", "/dev/null", path];
        exec("git", &args, None)?.stdout
    } else if staged {
        git(dir, &["diff", "--cached", "-M", "--", path])?
    } else {
        git(dir, &["diff", "--", path])?
    };
    Ok(out.chars().take(MAX_DIFF).collect())
}

/// Đưa file vào hoặc bỏ khỏi phần staged.
pub fn stage(dir: &Path, paths: &[String], staged: bool) -> Result<()> {
    let paths: Vec<&str> = paths.iter().map(String::as_str).collect();
    if paths.is_empty() {
        return Ok(());
    }
    let command: &[&str] = if staged { &["add", "-A", "--"] } else { &["reset", "-q", "--"] };
    git(dir, &[command, &paths[..]].concat())?;
    Ok(())
}

/// Commit cần sửa, như giao diện đang thấy. `branch` là "(detached)" khi HEAD rời nhánh.
#[derive(Debug, serde::Deserialize)]
pub struct Amend {
    pub branch: String,
    pub head: String,
}

fn check_amend(dir: &Path, expected: &Amend) -> Result<()> {
    let branch = git(dir, &["branch", "--show-current"])?;
    let branch = if branch.trim().is_empty() { "(detached)" } else { branch.trim() };
    if branch != expected.branch || git(dir, &["rev-parse", "HEAD"])?.trim() != expected.head {
        return Err("E:errHeadChanged".into());
    }
    Ok(())
}

/// Commit phần đang staged. `amend` sửa commit cuối, nhưng HEAD đã khác đi thì không sửa nhầm.
pub fn commit(dir: &Path, subject: &str, body: &str, amend: Option<&Amend>) -> Result<()> {
    let (subject, body) = (subject.trim(), body.trim());
    if subject.is_empty() {
        return Err("E:errNothingToCommit".into());
    }
    let mut args = vec!["commit", "-q", "-m", subject];
    if !body.is_empty() {
        args.extend(["-m", body]);
    }
    if let Some(expected) = amend {
        check_amend(dir, expected)?;
        args.push("--amend");
    }
    git(dir, &args)?;
    Ok(())
}
