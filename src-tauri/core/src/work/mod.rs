//! Làm việc với một bản clone: xem thay đổi, xem diff, commit.
mod status;
mod sync;
#[cfg(test)]
mod tests;

use std::path::Path;

pub use status::{status, Change, WorkStatus};
pub use sync::{switch_branch, sync};

use crate::process::{exec, run};
use crate::Result;

const MAX_DIFF: usize = 200_000;

fn text(dir: &Path) -> Result<&str> {
    dir.to_str().ok_or_else(|| "E:errBadPath".into())
}

/// Chạy git trong `dir`, tên file được hiểu đúng nghĩa đen (không phải mẫu glob).
fn git(dir: &Path, args: &[&str]) -> Result<String> {
    run("git", &[&["-C", text(dir)?, "--literal-pathspecs"], args].concat(), None)
}

fn succeeds(dir: &Path, args: &[&str]) -> Result<bool> {
    Ok(exec("git", &[&["-C", text(dir)?], args].concat(), None)?.code == Some(0))
}

pub fn diff(dir: &Path, path: &str, untracked: bool) -> Result<String> {
    let out = if untracked {
        // --no-index trả mã 1 khi có khác biệt, nên không dùng `run`.
        let args = ["-C", text(dir)?, "diff", "--no-index", "--", "/dev/null", path];
        exec("git", &args, None)?.stdout
    } else if succeeds(dir, &["rev-parse", "-q", "--verify", "HEAD"])? {
        git(dir, &["diff", "HEAD", "--", path])?
    } else {
        git(dir, &["diff", "--cached", "--", path])?
    };
    Ok(out.chars().take(MAX_DIFF).collect())
}

/// Commit đúng những file đã chọn. `all` nghĩa là người dùng chọn hết.
pub fn commit(dir: &Path, paths: &[String], all: bool, message: &str) -> Result<()> {
    let message = message.trim();
    if message.is_empty() || paths.is_empty() {
        return Err("E:errNothingToCommit".into());
    }
    let selected: Vec<&str> = paths.iter().map(String::as_str).collect();
    // Đang merge thì git không cho commit một phần.
    if all || succeeds(dir, &["rev-parse", "-q", "--verify", "MERGE_HEAD"])? {
        git(dir, &["add", "-A"])?;
        git(dir, &["commit", "-q", "-m", message])?;
        return Ok(());
    }
    // File đã xoá thì không `add` được; `commit -- <file>` tự ghi nhận việc xoá.
    let present: Vec<&str> =
        selected.iter().copied().filter(|p| dir.join(p).symlink_metadata().is_ok()).collect();
    if !present.is_empty() {
        git(dir, &[&["add", "-A", "--"], &present[..]].concat())?;
    }
    git(dir, &[&["commit", "-q", "-m", message, "--"], &selected[..]].concat())?;
    Ok(())
}
