//! Kiểm tra bản phát hành mới trên GitHub và cài đè.
mod install;
#[cfg(test)]
mod tests;

use serde::{Deserialize, Serialize};

pub use install::{can_install, install};

use crate::process::run;
use crate::Result;

const LATEST: &str = "https://api.github.com/repos/dungnt3095/github-cli-switch/releases/latest";

#[derive(Debug, Deserialize)]
pub struct Release {
    pub tag_name: String,
    pub html_url: String,
    pub assets: Vec<Asset>,
}

#[derive(Debug, Deserialize)]
pub struct Asset {
    pub name: String,
    pub browser_download_url: String,
    /// Dạng "sha256:<hex>", do GitHub tính khi nhận file.
    pub digest: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Update {
    pub version: String,
    pub url: String,
    /// App tự cài được; không thì người dùng tải ở trang phát hành.
    pub can_install: bool,
}

fn numbers(version: &str) -> Option<Vec<u32>> {
    version.trim_start_matches('v').split('.').map(|part| part.parse().ok()).collect()
}

fn is_newer(latest: &str, current: &str) -> bool {
    matches!((numbers(latest), numbers(current)), (Some(a), Some(b)) if a > b)
}

fn api_url() -> String {
    // Chỉ bản debug mới cho trỏ sang nơi khác để thử.
    let test = cfg!(debug_assertions).then(|| std::env::var("SWITCH_UPDATE_URL").ok()).flatten();
    test.unwrap_or_else(|| LATEST.into())
}

fn latest() -> Result<Release> {
    let args = ["-fsSL", "--max-time", "10", "-H", "User-Agent: github-cli-switch", &api_url()];
    serde_json::from_str(&run("curl", &args, None)?).map_err(|e| e.to_string())
}

/// `None` khi đang dùng bản mới nhất.
pub fn check(current: &str) -> Result<Option<Update>> {
    let release = latest()?;
    Ok(is_newer(&release.tag_name, current).then(|| Update {
        version: release.tag_name.trim_start_matches('v').into(),
        can_install: can_install(&release),
        url: release.html_url,
    }))
}
