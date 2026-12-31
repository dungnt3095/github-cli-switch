//! Tag, stash và remote.
use std::path::Path;

use serde::Serialize;

use crate::process::run;
use crate::work::git;
use crate::Result;

#[derive(Debug, Serialize)]
pub struct Stash {
    pub index: u32,
    pub message: String,
}

#[derive(Debug, Serialize)]
pub struct Remote {
    pub name: String,
    pub url: String,
}

#[derive(Debug, Serialize)]
pub struct Refs {
    pub tags: Vec<String>,
    pub stashes: Vec<Stash>,
    pub remotes: Vec<Remote>,
}

pub fn refs(dir: &Path) -> Result<Refs> {
    let tags = git(dir, &["tag", "--list", "--sort=-creatordate"])?.lines().map(String::from).collect();
    let stashes = git(dir, &["stash", "list", "--format=%gs"])?
        .lines()
        .enumerate()
        .map(|(index, message)| Stash { index: index as u32, message: message.into() })
        .collect();
    let remotes = git(dir, &["remote", "-v"])?
        .lines()
        .filter_map(|line| line.strip_suffix(" (fetch)")?.split_once('\t'))
        .map(|(name, url)| Remote { name: name.into(), url: url.into() })
        .collect();
    Ok(Refs { tags, stashes, remotes })
}

/// `action`: push, pop, apply hoặc drop.
pub fn stash(dir: &Path, action: &str, index: u32, message: &str) -> Result<()> {
    let name = format!("stash@{{{index}}}");
    let args: Vec<&str> = match action {
        "push" if message.trim().is_empty() => vec!["stash", "push", "--include-untracked"],
        "push" => vec!["stash", "push", "--include-untracked", "-m", message.trim()],
        "pop" | "apply" | "drop" => vec!["stash", action, &name],
        _ => return Err("E:errBadAction".into()),
    };
    // Không dùng --literal-pathspecs: cờ này làm `stash -u` không dọn được file chưa theo dõi.
    let dir = dir.to_str().ok_or("E:errBadPath")?;
    run("git", &[&["-C", dir], &args[..]].concat(), None)?;
    Ok(())
}

pub fn tag(dir: &Path, name: &str, delete: bool) -> Result<()> {
    let name = name.trim();
    if name.is_empty() || name.starts_with('-') {
        return Err(format!("E:errBadBranch|{name}"));
    }
    if delete {
        git(dir, &["tag", "-d", name])?;
    } else {
        git(dir, &["tag", name])?;
    }
    Ok(())
}
