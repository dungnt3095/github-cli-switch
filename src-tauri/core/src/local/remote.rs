//! Bản clone trên máy có đúng là của repo GitHub đang hiển thị không.
use std::path::Path;

use super::git;
use crate::process::exec;
use crate::Result;

/// Tách URL remote thành (máy chủ, "owner/name", có đi qua ssh không).
fn parse(url: &str) -> Option<(String, String, bool)> {
    let url = url.trim().trim_end_matches('/').trim_end_matches(".git");
    let (host, path, ssh) = match url.split_once("://") {
        Some((scheme, rest)) => {
            let (host, path) = rest.split_once('/')?;
            let host = host.rsplit('@').next()?.split(':').next()?;
            (host, path, scheme.contains("ssh"))
        }
        None => {
            let (host, path) = url.split_once(':')?; // git@github.com:owner/name
            (host.rsplit('@').next()?, path, true)
        }
    };
    Some((host.to_lowercase(), path.trim_start_matches('/').to_lowercase(), ssh))
}

/// Người có nhiều tài khoản hay đặt bí danh trong ~/.ssh/config (vd github-work), hỏi ssh tên thật.
fn is_github(host: &str, ssh: bool) -> bool {
    let real = |name: &str| name == "github.com" || name == "ssh.github.com";
    if real(host) || !ssh || host.starts_with('-') {
        return real(host);
    }
    let Ok(out) = exec("ssh", &["-G", host], None) else { return false };
    out.stdout.lines().filter_map(|line| line.strip_prefix("hostname ")).any(real)
}

pub(super) fn points_to(url: &str, full_name: &str) -> bool {
    parse(url).is_some_and(|(host, path, ssh)| path == full_name.to_lowercase() && is_github(&host, ssh))
}

fn config(dir: &Path, key: &str) -> Result<Option<String>> {
    let args = ["-C", dir.to_str().ok_or("E:errBadPath")?, "config", "--get", key];
    let out = exec("git", &args, None)?;
    match out.code {
        Some(0) => Ok(Some(out.stdout)),
        Some(1) => Ok(None),
        _ => Err(out.stderr),
    }
}

fn matches_remote(dir: &Path, remote: &str, full_name: &str, push: bool) -> bool {
    let mut args = vec!["remote", "get-url", "--all"];
    if push {
        args.push("--push");
    }
    args.extend(["--", remote]);
    git(dir, &args).is_ok_and(|urls| !urls.is_empty() && urls.lines().all(|url| points_to(url, full_name)))
}

/// Xét origin và nhánh đang theo dõi, kể cả khi dùng URL đẩy riêng.
pub(super) fn is_clone_of(dir: &Path, full_name: &str) -> Result<bool> {
    let branch = git(dir, &["branch", "--show-current"])?;
    let upstream = config(dir, &format!("branch.{branch}.remote"))?;
    let matches =
        |name| matches_remote(dir, name, full_name, false) && matches_remote(dir, name, full_name, true);
    Ok(matches("origin")
        && match upstream.as_deref() {
            None | Some("origin" | ".") => true,
            Some(name) => matches(name),
        })
}

/// Thứ tự chọn remote của git push. Kiểm tra mọi pushurl, kể cả khi dùng nhiều URL.
pub(super) fn push_target(dir: &Path, full_name: &str) -> Result<String> {
    let branch = git(dir, &["branch", "--show-current"])?;
    let name = config(dir, &format!("branch.{branch}.pushRemote"))?
        .or(config(dir, "remote.pushDefault")?)
        .or(config(dir, &format!("branch.{branch}.remote"))?)
        .unwrap_or_else(|| "origin".into());
    if !matches_remote(dir, &name, full_name, true) {
        return Err(format!("E:errPushTarget|{full_name}"));
    }
    Ok(name)
}

pub(super) fn fetch_target(dir: &Path, full_name: &str) -> Result<String> {
    let branch = git(dir, &["branch", "--show-current"])?;
    let name = config(dir, &format!("branch.{branch}.remote"))?.unwrap_or_else(|| "origin".into());
    if !matches_remote(dir, &name, full_name, false) {
        return Err(format!("E:errNotClone|{full_name}"));
    }
    Ok(name)
}
