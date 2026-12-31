//! Đọc `git status --porcelain=v2` thành dữ liệu cho giao diện.
use std::path::Path;

use serde::Serialize;

use super::git;
use crate::process::exec;
use crate::{Profile, Result};

#[derive(Debug, Serialize, PartialEq)]
pub struct Change {
    pub path: String,
    /// Tên cũ, khi file được đổi tên.
    pub from: Option<String>,
    /// Trạng thái phần staged và phần chưa staged: M, A, D, R, U, ? hoặc `.` (không đổi).
    pub index: char,
    pub work: char,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkStatus {
    /// Hash của commit đang đứng.
    pub head: String,
    pub branch: String,
    pub upstream: bool,
    pub ahead: u32,
    pub behind: u32,
    pub files: Vec<Change>,
    pub branches: Vec<String>,
    pub remote_branches: Vec<String>,
    /// user.name / user.email mà commit trong repo này sẽ mang.
    pub author: Profile,
}

fn change(path: &str, from: Option<&str>, xy: &str) -> Change {
    let mut codes = xy.chars();
    let (index, work) = (codes.next().unwrap_or('.'), codes.next().unwrap_or('.'));
    Change { path: path.into(), from: from.map(String::from), index, work }
}

pub(super) fn parse(out: &str, status: &mut WorkStatus) {
    let mut entries = out.split('\0');
    while let Some(entry) = entries.next() {
        let field = |count: usize| entry.splitn(count, ' ').collect::<Vec<_>>();
        if let Some(oid) = entry.strip_prefix("# branch.oid ") {
            status.head = oid.into();
        } else if let Some(head) = entry.strip_prefix("# branch.head ") {
            status.branch = head.into();
        } else if entry.starts_with("# branch.upstream ") {
            status.upstream = true;
        } else if let Some(counts) = entry.strip_prefix("# branch.ab ") {
            let mut numbers = counts.split(' ').map(|n| n[1..].parse().unwrap_or(0));
            status.ahead = numbers.next().unwrap_or(0);
            status.behind = numbers.next().unwrap_or(0);
        } else if let Some(path) = entry.strip_prefix("? ") {
            status.files.push(change(path, None, ".?"));
        } else if entry.starts_with("1 ") {
            if let [_, xy, .., path] = field(9)[..] {
                status.files.push(change(path, None, xy));
            }
        } else if entry.starts_with("2 ") {
            let from = entries.next();
            if let [_, xy, .., path] = field(10)[..] {
                status.files.push(change(path, from, xy));
            }
        } else if entry.starts_with("u ") {
            if let Some(path) = field(11).last() {
                status.files.push(change(path, None, ".U"));
            }
        }
    }
}

fn config(dir: &str, key: &str) -> Result<String> {
    Ok(exec("git", &["-C", dir, "config", "--get", key], None)?.stdout)
}

pub fn status(dir: &Path) -> Result<WorkStatus> {
    let path = super::text(dir)?;
    let out = git(dir, &["--no-optional-locks", "status", "--porcelain=v2", "--branch", "-z", "-uall"])?;
    let author = Profile { name: config(path, "user.name")?, email: config(path, "user.email")? };
    let mut status = WorkStatus {
        head: String::new(),
        branch: String::new(),
        upstream: false,
        ahead: 0,
        behind: 0,
        files: Vec::new(),
        branches: Vec::new(),
        remote_branches: Vec::new(),
        author,
    };
    parse(&out, &mut status);
    let refs = git(dir, &["for-each-ref", "--format=%(refname)", "refs/heads", "refs/remotes/origin"])?;
    for name in refs.lines() {
        if let Some(local) = name.strip_prefix("refs/heads/") {
            status.branches.push(local.into());
        }
    }
    status.remote_branches = refs
        .lines()
        .filter_map(|name| name.strip_prefix("refs/remotes/origin/"))
        .filter(|name| *name != "HEAD" && !status.branches.iter().any(|b| b == name))
        .map(String::from)
        .collect();
    Ok(status)
}
