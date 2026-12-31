//! Phần cài đặt nằm trong bản clone trên máy: danh tính riêng và remote.
use std::path::Path;

use serde::Serialize;

use crate::process::{exec, run};
use crate::Result;

#[derive(Debug, Serialize)]
pub struct Remote {
    pub name: String,
    pub url: String,
}

#[derive(Debug, Serialize)]
pub struct LocalSettings {
    /// Rỗng là repo dùng cấu hình chung của máy.
    pub name: String,
    pub email: String,
    pub remotes: Vec<Remote>,
}

pub fn settings(dir: &Path) -> Result<LocalSettings> {
    let dir = dir.to_str().ok_or("E:errBadPath")?;
    let get = |key| exec("git", &["-C", dir, "config", "--local", "--get", key], None).map(|o| o.stdout);
    let remotes = run("git", &["-C", dir, "remote", "-v"], None)?;
    let remotes = remotes.lines().filter_map(|line| {
        let (name, rest) = line.split_once('\t')?;
        let url = rest.strip_suffix(" (fetch)")?;
        Some(Remote { name: name.into(), url: url.into() })
    });
    Ok(LocalSettings { name: get("user.name")?, email: get("user.email")?, remotes: remotes.collect() })
}
