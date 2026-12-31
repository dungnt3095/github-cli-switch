//! Tài liệu markdown lưu trên máy, trong thư mục người dùng tự chọn.
#[cfg(test)]
mod tests;

use std::fs;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;

use serde::Serialize;

use crate::Result;

const MAX_BYTES: u64 = 1_000_000;

#[derive(Debug, Serialize)]
pub struct Note {
    pub name: String,
    pub modified: u64,
}

fn fail(error: std::io::Error) -> String {
    error.to_string()
}

/// Chỉ nhận tên file `.md` nằm ngay trong thư mục: không đường dẫn, không file ẩn.
fn path_of(dir: &Path, name: &str) -> Result<PathBuf> {
    let bad = |c: char| c.is_control() || "/\\<>:\"|?*".contains(c);
    if !name.ends_with(".md") || name.starts_with('.') || name.len() > 200 || name.contains(bad) {
        return Err(format!("E:errNoteName|{name}"));
    }
    let path = dir.join(name);
    // Không đi theo liên kết tượng trưng ra ngoài thư mục.
    if fs::symlink_metadata(&path).is_ok_and(|m| !m.is_file()) {
        return Err(format!("E:errNoteName|{name}"));
    }
    Ok(path)
}

/// Mới sửa nhất đứng đầu.
pub fn list(dir: &Path) -> Result<Vec<Note>> {
    let mut notes = Vec::new();
    for entry in fs::read_dir(dir).map_err(fail)?.flatten() {
        let name = entry.file_name().to_string_lossy().into_owned();
        let Ok(meta) = entry.metadata() else { continue };
        if !meta.is_file() || path_of(dir, &name).is_err() {
            continue;
        }
        let modified = meta.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok());
        notes.push(Note { name, modified: modified.map_or(0, |d| d.as_secs()) });
    }
    notes.sort_by(|a, b| b.modified.cmp(&a.modified).then_with(|| a.name.cmp(&b.name)));
    Ok(notes)
}

pub fn read(dir: &Path, name: &str) -> Result<String> {
    let path = path_of(dir, name)?;
    if fs::metadata(&path).map_err(fail)?.len() > MAX_BYTES {
        return Err(format!("E:errNoteTooBig|{name}"));
    }
    fs::read_to_string(path).map_err(fail)
}

/// `expected` là nội dung lúc mở (`None` khi tạo mới): file khác đi thì không ghi đè.
pub fn save(dir: &Path, name: &str, content: &str, expected: Option<&str>) -> Result<()> {
    let path = path_of(dir, name)?;
    // Lưu được thì phải mở lại được.
    if content.len() as u64 > MAX_BYTES {
        return Err(format!("E:errNoteTooBig|{name}"));
    }
    // So theo byte: file không phải UTF-8 cũng là file đang có, không được ghi đè.
    match (fs::read(&path), expected) {
        (Ok(_), None) => return Err(format!("E:errNoteExists|{name}")),
        (Ok(now), Some(before)) if now != before.as_bytes() => {
            return Err(format!("E:errNoteChanged|{name}"))
        }
        (Err(error), _) if error.kind() != ErrorKind::NotFound => return Err(fail(error)),
        (Err(_), Some(_)) => return Err(format!("E:errNoteChanged|{name}")),
        _ => {}
    }
    // Ghi ra file tạm rồi đổi tên, để mất điện giữa chừng không làm hỏng bản cũ.
    let temp = dir.join(format!(".{}.tmp", std::process::id()));
    let mut file = fs::File::create(&temp).map_err(fail)?;
    file.write_all(content.as_bytes()).and_then(|()| file.sync_all()).map_err(fail)?;
    fs::rename(&temp, path).map_err(fail)
}

/// Đưa vào thùng rác của máy, không xoá hẳn.
pub fn remove(dir: &Path, name: &str) -> Result<()> {
    trash::delete(path_of(dir, name)?).map_err(|e| e.to_string())
}
