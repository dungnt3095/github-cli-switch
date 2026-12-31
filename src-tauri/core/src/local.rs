//! Xoá bản clone trên máy: kiểm tra đúng repo rồi chuyển vào Thùng rác (còn khôi phục được).
use std::path::{Path, PathBuf};

use serde::Serialize;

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

/// URL remote có trỏ đúng `owner/name` không (https, ssh, có hoặc không có `.git`).
fn url_matches(url: &str, full_name: &str) -> bool {
    let url = url.trim_end_matches('/').trim_end_matches(".git").to_lowercase();
    let name = full_name.to_lowercase();
    url.strip_suffix(&name).is_some_and(|rest| rest.ends_with('/') || rest.ends_with(':'))
}

/// Chỉ cho xoá thư mục gốc của đúng repo đó, và không bao giờ là HOME, ổ đĩa hay thư mục chứa HOME.
fn checked_dir(dir: &Path, full_name: &str, home: &Path) -> Result<PathBuf> {
    let dir = dunce::canonicalize(dir).map_err(|_| format!("E:errNoDir|{}", dir.display()))?;
    let home = dunce::canonicalize(home).unwrap_or_else(|_| home.to_path_buf());
    let is_repo_root = dir.join(".git").is_dir();
    if dir.parent().is_none() || home.starts_with(&dir) || !is_repo_root {
        return Err(format!("E:errUnsafeDelete|{}", dir.display()));
    }
    let remotes = git(&dir, &["remote", "-v"])?;
    if !remotes.split_whitespace().any(|part| url_matches(part, full_name)) {
        return Err(format!("E:errWrongRepo|{full_name}"));
    }
    Ok(dir)
}

pub fn inspect(dir: &Path, full_name: &str, home: &Path) -> Result<LocalStatus> {
    let dir = checked_dir(dir, full_name, home)?;
    let count = |args: &[&str]| git(&dir, args).map(|out| out.lines().count());
    Ok(LocalStatus {
        changes: count(&["status", "--porcelain"])?,
        unpushed: count(&["log", "--branches", "--not", "--remotes", "--oneline"])?,
        stashes: count(&["stash", "list"])?,
    })
}

pub fn trash(dir: &Path, full_name: &str, home: &Path) -> Result<()> {
    let dir = checked_dir(dir, full_name, home)?;
    ::trash::delete(dir).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn matches_remote_urls() {
        for url in ["https://github.com/A/B.git", "git@github.com:a/b", "https://github.com/a/b/"] {
            assert!(url_matches(url, "a/b"), "{url}");
        }
        for url in ["https://github.com/a/bc", "https://github.com/xa/b", "(fetch)", "a/b"] {
            assert!(!url_matches(url, "a/b"), "{url}");
        }
    }

    #[test]
    fn only_accepts_the_matching_repo_root() {
        let home = std::env::temp_dir().join(format!("switch-core-home-{}", std::process::id()));
        let repo = home.join("web");
        std::fs::create_dir_all(repo.join("sub")).unwrap();
        run("git", &["init", "-q", repo.to_str().unwrap()], None).unwrap();
        git(&repo, &["remote", "add", "origin", "https://github.com/acme/web.git"]).unwrap();
        std::fs::write(repo.join("new.txt"), "x").unwrap();
        assert_eq!(inspect(&repo, "acme/web", &home).unwrap().changes, 1);
        assert!(inspect(&repo, "acme/api", &home).unwrap_err().starts_with("E:errWrongRepo"));
        for bad in [&home, &repo.join("sub")] {
            assert!(inspect(bad, "acme/web", &home).unwrap_err().starts_with("E:errUnsafeDelete"));
        }
        std::fs::remove_dir_all(home).unwrap();
    }
}
