//! Khoá SSH trong ~/.ssh. Chỉ đọc file .pub; nội dung khoá riêng không bao giờ được đọc.
#[cfg(test)]
mod tests;

use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;

use crate::process::{exec, run};
use crate::Result;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SshKey {
    pub name: String,
    pub fingerprint: String,
    pub public_key: String,
    /// Các `Host` trong ~/.ssh/config đang dùng khoá này.
    pub hosts: Vec<String>,
}

fn text(path: &Path) -> Result<&str> {
    path.to_str().ok_or_else(|| "E:errBadPath".into())
}

/// Ghép `Host` với `IdentityFile` trong file config của ssh: (tên file khoá, host).
fn used_by(config: &str) -> Vec<(String, String)> {
    let mut hosts: Vec<&str> = Vec::new();
    let mut found = Vec::new();
    for line in config.lines() {
        let line = line.trim();
        let Some((key, value)) = line.split_once(|c: char| c.is_whitespace() || c == '=') else { continue };
        let value = value.trim_matches(|c: char| c.is_whitespace() || c == '=' || c == '"');
        if key.eq_ignore_ascii_case("host") {
            hosts = value.split_whitespace().collect();
        } else if key.eq_ignore_ascii_case("identityfile") {
            let file = value.rsplit(['/', '\\']).next().unwrap_or(value);
            found.extend(hosts.iter().map(|host| (file.to_string(), host.to_string())));
        }
    }
    found
}

pub fn list(home: &Path) -> Result<Vec<SshKey>> {
    let dir = home.join(".ssh");
    let Ok(entries) = fs::read_dir(&dir) else { return Ok(Vec::new()) };
    let config = used_by(&fs::read_to_string(dir.join("config")).unwrap_or_default());
    let mut keys = Vec::new();
    for entry in entries.flatten() {
        let file = entry.file_name().to_string_lossy().into_owned();
        let Some(name) = file.strip_suffix(".pub") else { continue };
        let Ok(public_key) = fs::read_to_string(entry.path()) else { continue };
        let out = exec("ssh-keygen", &["-lf", text(&entry.path())?], None)?;
        if out.code != Some(0) {
            continue; // file .pub không phải khoá
        }
        let fingerprint = out.stdout.split_whitespace().nth(1).unwrap_or_default().to_string();
        let hosts = config.iter().filter(|(f, _)| f == name).map(|(_, host)| host.clone()).collect();
        keys.push(SshKey { name: name.into(), fingerprint, public_key: public_key.trim().into(), hosts });
    }
    keys.sort_by(|a, b| a.name.cmp(&b.name));
    Ok(keys)
}

fn path_of(home: &Path, name: &str) -> Result<PathBuf> {
    let allowed = |c: char| c.is_ascii_alphanumeric() || "_.-".contains(c);
    if name.is_empty() || name.starts_with(['.', '-']) || !name.chars().all(allowed) || name.ends_with(".pub")
    {
        return Err(format!("E:errKeyName|{name}"));
    }
    Ok(home.join(".ssh").join(name))
}

/// Tạo khoá ed25519 mới, không bao giờ ghi đè file đang có.
pub fn create(home: &Path, name: &str, comment: &str, passphrase: &str) -> Result<()> {
    let path = path_of(home, name)?;
    if path.exists() || path.with_file_name(format!("{name}.pub")).exists() {
        return Err(format!("E:errKeyExists|{name}"));
    }
    let dir = home.join(".ssh");
    if !dir.is_dir() {
        fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            fs::set_permissions(&dir, fs::Permissions::from_mode(0o700)).map_err(|e| e.to_string())?;
        }
    }
    let args = ["-q", "-t", "ed25519", "-f", text(&path)?, "-C", comment, "-N", passphrase];
    run("ssh-keygen", &args, None)?;
    Ok(())
}

/// Đưa cả cặp khoá vào thùng rác. Phải có file .pub, nên không xoá nhầm config hay known_hosts.
pub fn remove(home: &Path, name: &str) -> Result<()> {
    let path = path_of(home, name)?;
    let public = path.with_file_name(format!("{name}.pub"));
    if !public.is_file() {
        return Err(format!("E:errKeyName|{name}"));
    }
    let files: Vec<PathBuf> = [path, public].into_iter().filter(|p| p.is_file()).collect();
    trash::delete_all(files).map_err(|e| e.to_string())
}
