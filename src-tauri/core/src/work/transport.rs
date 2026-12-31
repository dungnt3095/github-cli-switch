//! Giữ tên remote và tracking, dùng HTTPS theo tài khoản đã chọn riêng cho từng lệnh.
use std::path::Path;

use super::{git, text};
use crate::{process::run, Result};

pub(super) fn rewrite(dir: &Path, repo: &str, remote: &str, push: bool) -> Result<String> {
    let raw_url = |key: &str| git(dir, &["config", "--get-all", &format!("remote.{remote}.{key}")]);
    let raw = if push { raw_url("pushurl").or_else(|_| raw_url("url"))? } else { raw_url("url")? };
    let bad = || format!("E:errGitTransport|{repo}");
    // Không truyền URL chứa mật khẩu trên dòng lệnh, không nhân bản một lần push.
    if raw.is_empty() || raw.lines().count() != 1 || raw.starts_with("https://") && raw.contains('@') {
        return Err(bad());
    }
    let url = format!("https://github.com/{repo}.git");
    let rule = format!("url.{url}.insteadOf={raw}");
    let mut args = vec!["-c", &rule, "remote", "get-url", "--all"];
    if push {
        args.push("--push");
    }
    args.extend(["--", remote]);
    if git(dir, &args)? != url {
        return Err(bad());
    }
    Ok(rule)
}

pub(super) fn send(dir: &Path, rule: &str, args: &[&str], token: &str) -> Result<()> {
    if token.is_empty() {
        return Err("E:errBadLogin".into());
    }
    let helper = [
        "-C",
        text(dir)?,
        "-c",
        rule,
        "-c",
        "protocol.ssh.allow=never",
        "-c",
        "http.https://github.com/.extraHeader=",
        "-c",
        "credential.https://github.com.helper=",
        "-c",
        "credential.https://github.com.helper=!gh auth git-credential",
    ];
    run("git", &[&helper[..], args].concat(), Some(token)).map(|_| ())
}
