//! Xoá bản clone trên máy: kiểm tra đúng repo rồi chuyển vào Thùng rác (còn khôi phục được).
use std::path::{Path, PathBuf};

use serde::Serialize;

mod remote;

use crate::process::run;
use crate::Result;

/// Những thứ chỉ có trên máy này, để cảnh báo trước khi xoá.
#[derive(Debug, Serialize)]
pub struct LocalStatus {
    pub changes: usize,
    pub unpushed: usize,
    pub stashes: usize,
}

fn git(dir: &Path, args: &[&str]) -> Result<String> {
    let dir = dir.to_str().ok_or("E:errBadPath")?;
    run("git", &[&["-C", dir], args].concat(), None)
}

/// Thư mục người dùng chọn phải là thư mục gốc của một bản clone đúng repo đó.
pub fn check_clone(dir: &Path, full_name: &str) -> Result<()> {
    checked_push_target(dir, full_name).map(|_| ())
}

pub(crate) fn checked_push_target(dir: &Path, full_name: &str) -> Result<String> {
    check_root(dir, full_name)?;
    if !remote::is_clone_of(dir, full_name)? {
        return Err(format!("E:errNotClone|{full_name}"));
    }
    remote::push_target(dir, full_name)
}

pub(crate) fn checked_fetch_target(dir: &Path, full_name: &str) -> Result<String> {
    check_root(dir, full_name)?;
    remote::fetch_target(dir, full_name)
}

fn check_root(dir: &Path, full_name: &str) -> Result<()> {
    crate::repo_admin::check_repo(full_name)?;
    let bad = || format!("E:errNotClone|{full_name}");
    let dir = dunce::canonicalize(dir).map_err(|_| bad())?;
    let top = git(&dir, &["rev-parse", "--show-toplevel"]).map_err(|_| bad())?;
    if dunce::canonicalize(top).map_err(|_| bad())? != dir {
        return Err(bad());
    }
    Ok(())
}

/// Chỉ cho xoá thư mục gốc của đúng repo đó, và không bao giờ là HOME, ổ đĩa hay thư mục chứa HOME.
fn checked_dir(dir: &Path, full_name: &str, home: &Path) -> Result<PathBuf> {
    let dir = dunce::canonicalize(dir).map_err(|_| format!("E:errNoDir|{}", dir.display()))?;
    let home = dunce::canonicalize(home).unwrap_or_else(|_| home.to_path_buf());
    let is_repo_root = dir.join(".git").is_dir();
    if dir.parent().is_none() || home.starts_with(&dir) || !is_repo_root {
        return Err(format!("E:errUnsafeDelete|{}", dir.display()));
    }
    if !remote::is_clone_of(&dir, full_name)? {
        return Err(format!("E:errWrongRepo|{full_name}"));
    }
    Ok(dir)
}

pub fn inspect(dir: &Path, full_name: &str, home: &Path) -> Result<LocalStatus> {
    let dir = checked_dir(dir, full_name, home)?;
    let count = |args: &[&str]| git(&dir, args).map(|out| out.lines().count());
    // HEAD rời nhánh cũng có thể giữ commit chưa push; repo chưa có commit thì không có HEAD.
    let head = git(&dir, &["rev-parse", "-q", "--verify", "HEAD"]).map(|_| "HEAD");
    let mut unpushed = vec!["log", "--branches"];
    unpushed.extend(head.ok());
    unpushed.extend(["--not", "--remotes", "--oneline"]);
    Ok(LocalStatus {
        changes: count(&["status", "--porcelain"])?,
        unpushed: count(&unpushed)?,
        stashes: count(&["stash", "list"])?,
    })
}

pub fn trash(dir: &Path, full_name: &str, home: &Path) -> Result<()> {
    let dir = checked_dir(dir, full_name, home)?;
    ::trash::delete(dir).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests;
