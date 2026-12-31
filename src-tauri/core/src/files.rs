//! Xem mã nguồn trong thư mục repo (chỉ đọc).
#[cfg(test)]
mod tests;

use std::fs;
use std::path::{Component, Path};

use serde::Serialize;

use crate::process::run;
use crate::Result;

const MAX_BYTES: u64 = 500_000;
const MAX_FILES: usize = 20_000;

#[derive(Debug, Serialize, PartialEq)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum FileContent {
    Text { text: String },
    Binary,
    TooBig,
}

/// File đang theo dõi và file mới chưa bị .gitignore bỏ qua.
pub fn list(dir: &Path) -> Result<Vec<String>> {
    let folder = dir.to_str().ok_or("E:errBadPath")?;
    let args = ["-C", folder, "ls-files", "-z", "--cached", "--others", "--exclude-standard"];
    let out = run("git", &args, None)?;
    let mut files: Vec<String> = out
        .split('\0')
        // File đã xoá mà chưa commit vẫn nằm trong danh sách của git, bỏ đi.
        .filter(|path| !path.is_empty() && fs::symlink_metadata(dir.join(path)).is_ok_and(|m| !m.is_dir()))
        .map(String::from)
        .collect();
    files.sort();
    files.dedup(); // file đang xung đột được git liệt kê nhiều lần
    files.truncate(MAX_FILES);
    Ok(files)
}

pub fn read(dir: &Path, path: &str) -> Result<FileContent> {
    let bad = || "E:errBadPath".to_string();
    let inside = |part: Component| matches!(part, Component::Normal(name) if name != ".git");
    if path.is_empty() || !Path::new(path).components().all(inside) {
        return Err(bad());
    }
    // Liên kết tượng trưng trỏ ra ngoài repo thì không đọc.
    let root = dunce::canonicalize(dir).map_err(|e| e.to_string())?;
    let full = dunce::canonicalize(root.join(path)).map_err(|e| e.to_string())?;
    if !full.starts_with(&root) {
        return Err(bad());
    }
    let meta = fs::metadata(&full).map_err(|e| e.to_string())?;
    if !meta.is_file() {
        return Err(bad());
    }
    if meta.len() > MAX_BYTES {
        return Ok(FileContent::TooBig);
    }
    let bytes = fs::read(&full).map_err(|e| e.to_string())?;
    if bytes.contains(&0) {
        return Ok(FileContent::Binary);
    }
    Ok(match String::from_utf8(bytes) {
        Ok(text) => FileContent::Text { text },
        Err(_) => FileContent::Binary,
    })
}
