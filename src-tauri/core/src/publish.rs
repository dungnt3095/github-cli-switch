//! Tạo repo GitHub từ một thư mục có sẵn: xem trước sẽ đẩy gì, rồi git init + commit đầu tiên.
//! Việc tạo repo và push do `gh repo create --source` làm.
use std::path::{Path, PathBuf};

use serde::Serialize;

use crate::process::{exec, run};
use crate::{git, Profile, Result};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderPreview {
    pub has_remote: bool,
    pub has_commits: bool,
    /// Chưa có commit: số file sẽ được commit. Đã có commit: số thay đổi chưa commit (không được đẩy).
    pub files: usize,
    /// File trông như chứa bí mật, cần người dùng tự kiểm tra.
    pub sensitive: Vec<String>,
}

fn looks_secret(path: &str) -> bool {
    let name = path.rsplit('/').next().unwrap_or(path).to_lowercase();
    let env = name == ".env"
        || name.starts_with(".env.") && !name.ends_with(".example") && !name.ends_with(".sample");
    env || [".pem", ".key", ".p12", ".pfx", ".keystore"].iter().any(|ext| name.ends_with(ext))
        || ["id_rsa", "id_ed25519", "credentials.json", ".npmrc"].contains(&name.as_str())
}

fn text(dir: &Path) -> Result<&str> {
    dir.to_str().ok_or_else(|| "E:errBadPath".into())
}

/// Không bao giờ đẩy cả HOME, ổ đĩa, hay một thư mục con của repo khác.
fn checked_dir(dir: &Path, home: &Path) -> Result<PathBuf> {
    let dir = dunce::canonicalize(dir).map_err(|_| format!("E:errNoDir|{}", dir.display()))?;
    let home = dunce::canonicalize(home).unwrap_or_else(|_| home.to_path_buf());
    if dir.parent().is_none() || home.starts_with(&dir) {
        return Err(format!("E:errUnsafeFolder|{}", dir.display()));
    }
    let top = exec("git", &["-C", text(&dir)?, "rev-parse", "--show-toplevel"], None)?;
    if top.code == Some(0) && dunce::canonicalize(&top.stdout).is_ok_and(|top| top != dir) {
        return Err(format!("E:errInsideRepo|{}", top.stdout));
    }
    Ok(dir)
}

fn has_commits(dir: &str) -> Result<bool> {
    Ok(exec("git", &["-C", dir, "rev-parse", "--verify", "-q", "HEAD"], None)?.code == Some(0))
}

/// Danh sách file git sẽ thấy. Thư mục chưa phải repo thì mượn một git dir tạm, không đụng vào thư mục.
fn list_files(dir: &Path) -> Result<Vec<String>> {
    let path = text(dir)?;
    let args = ["ls-files", "-z", "--cached", "--others", "--exclude-standard"];
    let out = if dir.join(".git").exists() {
        run("git", &[&["-C", path], &args[..]].concat(), None)?
    } else {
        let id = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH);
        let temp = std::env::temp_dir().join(format!("switch-preview-{}", id.unwrap_or_default().as_nanos()));
        let base = ["--git-dir", text(&temp)?, "--work-tree", path];
        run("git", &[&base[..], &["init", "-q"]].concat(), None)?;
        let out = run("git", &[&["-C", path], &base[..], &args[..]].concat(), None);
        let _ = std::fs::remove_dir_all(&temp);
        out?
    };
    Ok(out.split('\0').filter(|f| !f.is_empty()).map(String::from).collect())
}

/// Mọi file từng xuất hiện trong các commit sẽ được push.
fn committed_files(dir: &str) -> Result<Vec<String>> {
    // Luôn xét commit đầu tiên, kể cả khi Git đặt log.showRoot=false.
    let args = ["-C", dir, "log", "HEAD", "--root", "-z", "-m", "--no-renames", "--name-only", "--format="];
    let out = run("git", &args, None)?;
    Ok(out.split('\0').map(|f| f.trim_start_matches('\n').to_string()).filter(|f| !f.is_empty()).collect())
}

fn secrets(files: Vec<String>) -> Vec<String> {
    let mut found: Vec<String> = files.into_iter().filter(|f| looks_secret(f)).collect();
    found.sort();
    found.dedup();
    found
}

fn unseen(files: &[String], accepted: &[String]) -> Result<()> {
    match files.iter().find(|file| !accepted.contains(file)) {
        Some(file) => Err(format!("E:errNewSensitive|{file}")),
        None => Ok(()),
    }
}

pub fn inspect(dir: &Path, home: &Path) -> Result<FolderPreview> {
    let dir = checked_dir(dir, home)?;
    let path = text(&dir)?;
    let is_repo = dir.join(".git").exists();
    let has_commits = is_repo && has_commits(path)?;
    let has_remote =
        is_repo && exec("git", &["-C", path, "remote", "get-url", "origin"], None)?.code == Some(0);
    let listed = list_files(&dir)?;
    let files = if has_commits {
        run("git", &["-C", path, "status", "--porcelain"], None)?.lines().count()
    } else {
        listed.len()
    };
    // Push đẩy cả lịch sử, nên file đã xoá hay `git rm` chưa commit vẫn lên GitHub.
    let mut all = listed;
    if has_commits {
        all.extend(committed_files(path)?);
    }
    let sensitive = secrets(all);
    Ok(FolderPreview { has_remote, has_commits, files, sensitive })
}

/// Đưa thư mục về trạng thái push được: có repo git và ít nhất một commit.
/// `accepted` là các file nhạy cảm người dùng đã xem và đồng ý ở bước xem trước.
pub fn prepare(dir: &Path, home: &Path, profile: Option<&Profile>, accepted: &[String]) -> Result<()> {
    let preview = inspect(dir, home)?;
    if preview.has_remote {
        return Err("E:errHasRemote".into());
    }
    if !preview.has_commits && preview.files == 0 {
        return Err("E:errNothingToCommit".into());
    }
    unseen(&preview.sensitive, accepted)?;
    // Commit đầu tiên phải mang đúng tên của tài khoản này, không mượn git config chung của acc khác.
    if !preview.has_commits && profile.is_none() {
        return Err("E:errNoIdentity".into());
    }
    let dir = checked_dir(dir, home)?;
    let path = text(&dir)?;
    if !dir.join(".git").exists() {
        run("git", &["-C", path, "init", "-q", "-b", "main"], None)?;
    }
    if let Some(profile) = profile {
        git::set_repo_identity(&dir, profile)?;
    }
    if !preview.has_commits {
        run("git", &["-C", path, "add", "-A"], None)?;
        // Kiểm tra đúng những gì sắp được commit: file có thể vừa xuất hiện sau bước xem trước.
        unseen(&secrets(list_files(&dir)?), accepted)?;
        run("git", &["-C", path, "commit", "-q", "-m", "Initial commit"], None)?;
    }
    Ok(())
}

#[cfg(test)]
mod tests;
