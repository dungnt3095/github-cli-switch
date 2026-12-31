//! Thông tin của một tài khoản cho trang Cài đặt: tổ chức, quyền của token, credential helper, khoá GPG.
use serde::{Deserialize, Serialize};

use crate::process::{exec, run};
use crate::{accounts, Result};

const HELPER_KEY: &str = "credential.https://github.com.helper";

#[derive(Debug, Serialize, Deserialize)]
pub struct Org {
    pub login: String,
    pub role: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AccountInfo {
    /// `None` khi token không đọc được danh sách tổ chức.
    pub orgs: Option<Vec<Org>>,
    pub scopes: Vec<String>,
    /// git có đang lấy mật khẩu HTTPS từ gh không.
    pub helper: bool,
    pub gpg_keys: usize,
}

/// Lấy quyền của token từ header `X-Oauth-Scopes` trong đầu ra của `gh api -i`.
fn parse_scopes(response: &str) -> Vec<String> {
    let header = response.lines().take_while(|line| !line.is_empty()).find_map(|line| {
        let (name, value) = line.split_once(':')?;
        name.eq_ignore_ascii_case("x-oauth-scopes").then_some(value)
    });
    let scopes = header.unwrap_or_default().split(',').map(str::trim);
    scopes.filter(|s| !s.is_empty()).map(String::from).collect()
}

fn orgs(token: &str) -> Option<Vec<Org>> {
    let filter = ".[] | {login: .organization.login, role}";
    let args = ["api", "--paginate", "user/memberships/orgs?state=active", "--jq", filter];
    let out = run("gh", &args, Some(token)).ok()?;
    out.lines().map(|line| serde_json::from_str(line).ok()).collect()
}

/// Chỉ đếm khoá bí mật; máy không có gpg thì là 0.
fn gpg_keys() -> usize {
    let out = exec("gpg", &["--batch", "--list-secret-keys", "--with-colons"], None);
    out.map(|o| o.stdout.lines().filter(|line| line.starts_with("sec:")).count()).unwrap_or(0)
}

pub fn info(login: &str) -> Result<AccountInfo> {
    let token = accounts::token_for(login)?;
    let response = run("gh", &["api", "-i", "user"], Some(&token))?;
    let helper = exec("git", &["config", "--global", "--get-all", HELPER_KEY], None)?;
    Ok(AccountInfo {
        orgs: orgs(&token),
        scopes: parse_scopes(&response),
        helper: helper.stdout.contains("auth git-credential"),
        gpg_keys: gpg_keys(),
    })
}

pub fn set_helper(on: bool) -> Result<()> {
    if on {
        run("gh", &["auth", "setup-git", "--hostname", "github.com"], None)?;
        return Ok(());
    }
    let out = exec("git", &["config", "--global", "--unset-all", HELPER_KEY], None)?;
    // Mã 5: khoá vốn chưa được đặt.
    if matches!(out.code, Some(0 | 5)) {
        Ok(())
    } else {
        Err(out.stderr)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_scopes_from_headers_only() {
        let response = "HTTP/2.0 200 OK\nX-Oauth-Scopes: repo, read:org\n\n{\"x-oauth-scopes\": \"no\"}";
        assert_eq!(parse_scopes(response), ["repo", "read:org"]);
        assert!(parse_scopes("HTTP/2.0 200 OK\n\nbody").is_empty());
    }
}
