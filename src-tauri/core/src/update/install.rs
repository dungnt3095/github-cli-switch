//! Tải bộ cài của bản mới, đối chiếu SHA-256 rồi cài. Tự cài được: .deb (Linux) và Windows.
use std::path::{Path, PathBuf};

use sha2::{Digest, Sha256};

use super::{latest, Asset, Release};
use crate::process::{exec, run};
use crate::Result;

/// Đuôi tên file hợp với máy này; `None` khi kiểu cài này không tự cập nhật được.
fn suffix() -> Option<&'static str> {
    if !cfg!(target_arch = "x86_64") {
        None
    } else if cfg!(windows) {
        Some("-setup.exe")
    } else if cfg!(target_os = "linux") && installed_by_dpkg() {
        Some("_amd64.deb")
    } else {
        None
    }
}

fn installed_by_dpkg() -> bool {
    let from_usr = std::env::current_exe().is_ok_and(|exe| exe.starts_with("/usr/bin"));
    from_usr && exec("dpkg", &["-S", "/usr/bin/github-cli-switch"], None).is_ok_and(|o| o.code == Some(0))
}

fn pick(release: &Release) -> Option<&Asset> {
    let suffix = suffix()?;
    release.assets.iter().find(|a| a.name.ends_with(suffix))
}

pub fn can_install(release: &Release) -> bool {
    pick(release).is_some()
}

pub(super) fn verify(file: &Path, digest: Option<&str>) -> Result<()> {
    let bytes = std::fs::read(file).map_err(|e| e.to_string())?;
    let actual: String = Sha256::digest(bytes).iter().map(|b| format!("{b:02x}")).collect();
    match digest.and_then(|d| d.strip_prefix("sha256:")) {
        Some(expected) if expected.eq_ignore_ascii_case(&actual) => Ok(()),
        _ => Err("E:errBadDownload".into()),
    }
}

/// Thư mục mới, chỉ người dùng này ghi được, để file không bị thay trước khi cài.
fn private_dir() -> Result<PathBuf> {
    let stamp = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap_or_default();
    let dir = std::env::temp_dir().join(format!("switch-update-{}", stamp.as_nanos()));
    let mut builder = std::fs::DirBuilder::new();
    #[cfg(unix)]
    std::os::unix::fs::DirBuilderExt::mode(&mut builder, 0o700);
    builder.create(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn download(asset: &Asset) -> Result<PathBuf> {
    if !asset.browser_download_url.starts_with("https://github.com/") {
        return Err("E:errBadDownload".into());
    }
    let file = private_dir()?.join("setup").with_extension(if cfg!(windows) { "exe" } else { "deb" });
    let path = file.to_str().ok_or("E:errBadPath")?;
    run("curl", &["-fsSL", "--max-time", "600", "-o", path, &asset.browser_download_url], None)?;
    verify(&file, asset.digest.as_deref())?;
    Ok(file)
}

/// Cài bản mới nhất. Xong thì app phải đóng: Linux mở lại bản mới, Windows để bộ cài tự lo.
pub fn install() -> Result<()> {
    let release = latest()?;
    let file = download(pick(&release).ok_or("E:errNoInstaller")?)?;
    if cfg!(windows) {
        std::process::Command::new(&file).spawn().map_err(|e| e.to_string())?;
        return Ok(());
    }
    // pkexec hiện hộp thoại hỏi mật khẩu của hệ thống.
    let path = file.to_str().ok_or("E:errBadPath")?;
    let out = exec("pkexec", &["apt-get", "install", "-y", "--reinstall", path], None)?;
    match out.code {
        Some(0) => {}
        Some(126 | 127) => return Err("E:errUpdateCancelled".into()),
        _ => return Err(out.stderr),
    }
    // Đợi app này thoát hẳn rồi mở bản mới (app chỉ cho chạy một cửa sổ).
    std::process::Command::new("sh")
        .args(["-c", "sleep 1; exec /usr/bin/github-cli-switch"])
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}
