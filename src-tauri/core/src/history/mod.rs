//! Lịch sử commit và nội dung từng commit.
mod refs;
#[cfg(test)]
mod tests;

use std::path::Path;

use serde::Serialize;

pub use refs::{refs, stash, tag, Refs};

use crate::work::{git, Change};
use crate::Result;

const PAGE: &str = "-n200";

#[derive(Debug, Serialize, PartialEq)]
pub struct Commit {
    pub hash: String,
    pub parents: Vec<String>,
    pub author: String,
    /// Thời điểm commit, tính bằng giây.
    pub time: i64,
    pub refs: Vec<String>,
    pub subject: String,
    pub body: String,
}

fn parse(out: &str) -> Vec<Commit> {
    out.split('\x1e')
        .filter_map(|record| {
            let f: Vec<&str> = record.trim_start_matches('\n').split('\x1f').collect();
            let [hash, parents, author, time, refs, subject, body] = f[..] else { return None };
            Some(Commit {
                hash: hash.into(),
                parents: parents.split_whitespace().map(String::from).collect(),
                author: author.into(),
                time: time.parse().unwrap_or(0),
                refs: refs.split(", ").filter(|r| !r.is_empty()).map(String::from).collect(),
                subject: subject.into(),
                body: body.trim().into(),
            })
        })
        .collect()
}

/// `revision` rỗng nghĩa là mọi nhánh.
pub fn log(dir: &Path, revision: &str) -> Result<Vec<Commit>> {
    let format = "--format=%H%x1f%P%x1f%an%x1f%at%x1f%D%x1f%s%x1f%b%x1e";
    let mut args = vec!["log", "--topo-order", PAGE, format];
    if revision.is_empty() {
        args.extend(["--branches", "--remotes", "--tags", "HEAD"]);
    } else if revision.starts_with('-') {
        return Err(format!("E:errBadBranch|{revision}"));
    } else {
        args.push(revision);
    }
    args.push("--");
    match git(dir, &args) {
        // Repo chưa có commit nào thì lịch sử rỗng.
        Err(error)
            if error.contains("does not have any commits") || error.contains("bad revision 'HEAD'") =>
        {
            Ok(Vec::new())
        }
        out => Ok(parse(&out?)),
    }
}

fn check_hash(hash: &str) -> Result<&str> {
    let ok = !hash.is_empty() && hash.chars().all(|c| c.is_ascii_hexdigit());
    ok.then_some(hash).ok_or_else(|| "E:errBadPath".into())
}

/// File thay đổi trong một commit (merge thì so với cha đầu tiên).
pub fn commit_files(dir: &Path, hash: &str) -> Result<Vec<Change>> {
    let args =
        ["show", "--format=", "--name-status", "-z", "-M", "--diff-merges=first-parent", check_hash(hash)?];
    let out = git(dir, &args)?;
    let mut fields = out.split('\0').filter(|f| !f.is_empty());
    let mut files = Vec::new();
    while let Some(status) = fields.next() {
        let kind = status.trim().chars().next().unwrap_or('M');
        let first = fields.next().unwrap_or_default();
        // Đổi tên và sao chép có hai đường dẫn: cũ rồi mới.
        let second = matches!(kind, 'R' | 'C').then(|| fields.next()).flatten();
        let (path, from) = second.map_or((first, None), |new| (new, Some(first.to_string())));
        files.push(Change { path: path.into(), from, index: kind, work: '.' });
    }
    Ok(files)
}

pub fn commit_diff(dir: &Path, hash: &str, path: &str) -> Result<String> {
    let args = ["show", "--format=", "-M", "--diff-merges=first-parent", check_hash(hash)?, "--", path];
    Ok(git(dir, &args)?.chars().take(crate::work::MAX_DIFF).collect())
}
