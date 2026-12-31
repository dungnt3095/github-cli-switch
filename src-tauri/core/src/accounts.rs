//! Tài khoản GitHub mà gh đang giữ.
use std::collections::BTreeMap;

use serde::Deserialize;

use crate::process::{exec, run};
use crate::{git, Account, Profile, Result};

const HOST: &str = "github.com";

/// Chặn chuỗi có thể bị hiểu thành cờ lệnh.
pub fn check_login(login: &str) -> Result<&str> {
    let ok = login.chars().next().is_some_and(|c| c.is_ascii_alphanumeric())
        && login.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_');
    if ok {
        Ok(login)
    } else {
        Err("E:errBadLogin".into())
    }
}

fn parse_json(json: &str) -> Result<Vec<Account>> {
    #[derive(Deserialize)]
    struct Status {
        hosts: BTreeMap<String, Vec<Account>>,
    }
    let mut status: Status = serde_json::from_str(json).map_err(|e| e.to_string())?;
    Ok(status.hosts.remove(HOST).unwrap_or_default())
}

/// Đọc dạng chữ của `gh auth status`, cho bản gh cũ (vd 2.46 trong kho Ubuntu) chưa có `--json`.
fn parse_text(text: &str) -> Vec<Account> {
    let mut accounts: Vec<Account> = Vec::new();
    for line in text.lines() {
        let ok = line.contains("Logged in to");
        if ok || line.contains("Failed to log in to") {
            if let Some((_, rest)) = line.split_once(" account ") {
                accounts.push(Account {
                    login: rest.split_whitespace().next().unwrap_or_default().into(),
                    active: false,
                    state: if ok { "success" } else { "error" }.into(),
                });
            }
        } else if line.contains("Active account: true") {
            if let Some(last) = accounts.last_mut() {
                last.active = true;
            }
        }
    }
    accounts
}

pub fn list() -> Result<Vec<Account>> {
    let args = ["auth", "status", "--hostname", HOST, "--json", "hosts"];
    let json = exec("gh", &args, None)?;
    if json.code == Some(0) {
        return parse_json(&json.stdout);
    }
    if !json.stderr.contains("unknown flag") {
        return Err(json.stderr);
    }
    // Bản cũ in ra stderr và trả mã lỗi khi chưa đăng nhập hoặc token hỏng.
    let text = exec("gh", &args[..4], None)?;
    Ok(parse_text(&format!("{}\n{}", text.stdout, text.stderr)))
}

fn auth(action: &str, login: &str) -> Result<String> {
    let login = check_login(login)?;
    run("gh", &["auth", action, "--hostname", HOST, "--user", login], None)
}

pub fn switch(login: &str, profile: &Profile) -> Result<()> {
    let profile = crate::profiles::clean(profile)?;
    auth("switch", login)?;
    git::set_global_identity(&profile)
}

/// Đăng xuất khỏi gh trên máy này (không xoá tài khoản trên GitHub).
pub fn logout(login: &str) -> Result<()> {
    auth("logout", login).map(|_| ())
}

/// Token của đúng tài khoản, để đọc dữ liệu mà không phải đổi tài khoản đang dùng.
pub fn token_for(login: &str) -> Result<String> {
    auth("token", login)
}

pub fn suggest_profile(login: &str) -> Result<Profile> {
    #[derive(Deserialize)]
    struct User {
        id: u64,
        login: String,
        name: Option<String>,
        email: Option<String>,
    }
    let json = run("gh", &["api", "user"], Some(&token_for(login)?))?;
    let user: User = serde_json::from_str(&json).map_err(|e| e.to_string())?;
    let noreply = format!("{}+{}@users.noreply.github.com", user.id, user.login);
    Ok(Profile {
        email: user.email.unwrap_or(noreply),
        name: user.name.filter(|n| !n.is_empty()).unwrap_or(user.login),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_flag_like_login() {
        assert!(check_login("--help").is_err());
        assert!(check_login("").is_err());
        assert_eq!(check_login("an-95"), Ok("an-95"));
    }

    #[test]
    fn parses_new_and_old_gh_status() {
        let json = r#"{"hosts":{"github.com":[{"login":"a","active":true,"state":"success"}]}}"#;
        assert_eq!(parse_json(json).unwrap()[0].login, "a");
        let accounts = parse_text(
            "  ✓ Logged in to github.com account a (keyring)\n  - Active account: true\n\
             \n  X Failed to log in to github.com account b (keyring)\n  - Active account: false\n",
        );
        let got: Vec<_> = accounts.iter().map(|a| (a.login.as_str(), a.active, a.state.as_str())).collect();
        assert_eq!(got, [("a", true, "success"), ("b", false, "error")]);
        assert!(parse_text("You are not logged into any GitHub hosts.").is_empty());
    }
}
