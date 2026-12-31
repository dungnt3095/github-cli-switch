//! Environment, secret và variable của GitHub Actions.
use serde::{Deserialize, Serialize};

use super::api::{api_error, call, list};
use super::check_repo;
use crate::process::run_input;
use crate::{accounts, Result};

#[derive(Debug, Serialize, Deserialize)]
pub struct Value {
    pub name: String,
    /// Secret không đọc lại được nên để trống.
    #[serde(default)]
    pub value: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct Values {
    pub secrets: Vec<Value>,
    pub variables: Vec<Value>,
}

/// Tên environment được phép có dấu cách và dấu "/", nên phải mã hoá khi đưa vào đường dẫn.
pub(super) fn encode(text: &str) -> String {
    let keep = |b: u8| b.is_ascii_alphanumeric() || b"-_.~".contains(&b);
    text.bytes().map(|b| if keep(b) { (b as char).to_string() } else { format!("%{b:02X}") }).collect()
}

pub(super) fn check_env(env: &str) -> Result<&str> {
    let ok = !env.is_empty() && env != "." && env != ".." && !env.starts_with('-');
    if ok && !env.chars().any(char::is_control) {
        Ok(env)
    } else {
        Err(format!("E:errEnvName|{env}"))
    }
}

pub(super) fn check_name(name: &str) -> Result<&str> {
    let ok = name.chars().next().is_some_and(|c| c.is_ascii_alphabetic() || c == '_')
        && name.chars().all(|c| c.is_ascii_alphanumeric() || c == '_')
        && !name.to_ascii_uppercase().starts_with("GITHUB_");
    if ok {
        Ok(name)
    } else {
        Err(format!("E:errValueName|{name}"))
    }
}

/// Đường dẫn gốc của secret/variable: của cả repo, hoặc của một environment.
fn base(repo: &str, env: Option<&str>) -> Result<String> {
    let repo = check_repo(repo)?;
    Ok(match env {
        Some(env) => format!("repos/{repo}/environments/{}", encode(check_env(env)?)),
        None => format!("repos/{repo}/actions"),
    })
}

pub fn environments(repo: &str, login: &str) -> Result<Vec<String>> {
    let path = format!("repos/{}/environments?per_page=100", check_repo(repo)?);
    list(login, &path, ".environments[] | .name | tojson")
}

pub fn set_environment(repo: &str, login: &str, env: &str, keep: bool) -> Result<()> {
    let path = base(repo, Some(env))?;
    call(login, if keep { "PUT" } else { "DELETE" }, &path, None).map(|_| ())
}

pub fn values(repo: &str, login: &str, env: Option<&str>) -> Result<Values> {
    let base = base(repo, env)?;
    Ok(Values {
        secrets: list(login, &format!("{base}/secrets?per_page=100"), ".secrets[] | {name}")?,
        variables: list(login, &format!("{base}/variables?per_page=30"), ".variables[] | {name, value}")?,
    })
}

/// Để `gh` tự mã hoá secret; giá trị đi qua stdin.
pub fn set_value(
    repo: &str,
    login: &str,
    env: Option<&str>,
    secret: bool,
    name: &str,
    value: &str,
) -> Result<()> {
    let repo = check_repo(repo)?;
    let kind = if secret { "secret" } else { "variable" };
    let mut args = vec![kind, "set", check_name(name)?, "--repo", repo];
    if let Some(env) = env {
        args.extend(["--env", check_env(env)?]);
    }
    let out = run_input("gh", &args, Some(&accounts::token_for(login)?), value)?;
    if out.code == Some(0) {
        Ok(())
    } else {
        Err(api_error(&out))
    }
}

pub fn delete_value(repo: &str, login: &str, env: Option<&str>, secret: bool, name: &str) -> Result<()> {
    let kind = if secret { "secrets" } else { "variables" };
    let path = format!("{}/{kind}/{}", base(repo, env)?, check_name(name)?);
    call(login, "DELETE", &path, None).map(|_| ())
}
