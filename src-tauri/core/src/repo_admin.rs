//! Cài đặt của một repo trên GitHub. Quyền do GitHub kiểm tra theo token của tài khoản đang chọn.
pub mod actions;
pub(crate) mod api;
pub mod local;
pub mod people;
pub mod read;
#[cfg(test)]
mod tests;
pub mod write;

use serde::Serialize;
use serde_json::{Map, Value};

use crate::{accounts, Result};
use api::{call, list};

/// Những trường của `PATCH repos/{repo}` mà giao diện được sửa.
const FIELDS: [&str; 12] = [
    "description",
    "homepage",
    "visibility",
    "default_branch",
    "has_issues",
    "has_wiki",
    "has_projects",
    "allow_merge_commit",
    "allow_squash_merge",
    "allow_rebase_merge",
    "delete_branch_on_merge",
    "archived",
];

#[derive(Debug, Serialize)]
pub struct Info {
    /// Nguyên văn GitHub trả về, chỉ giữ các trường trong `FIELDS`.
    pub fields: Map<String, Value>,
    /// admin, maintain, write, triage hoặc read.
    pub role: &'static str,
    /// Repo của tổ chức mới chọn được vai trò cho người cộng tác.
    pub organization: bool,
    pub branches: Vec<String>,
}

pub(crate) fn check_repo(repo: &str) -> Result<&str> {
    let part = |p: &str| {
        !p.is_empty()
            && p != "."
            && p != ".."
            && !p.starts_with('-')
            && p.chars().all(|c| c.is_ascii_alphanumeric() || "-_.".contains(c))
    };
    match repo.split_once('/') {
        Some((owner, name)) if part(owner) && part(name) => Ok(repo),
        _ => Err("E:errBadRepo".into()),
    }
}

fn role(permissions: &Value) -> &'static str {
    let has = |key: &str| permissions[key] == true;
    match () {
        _ if has("admin") => "admin",
        _ if has("maintain") => "maintain",
        _ if has("push") => "write",
        _ if has("triage") => "triage",
        _ => "read",
    }
}

fn parse_info(json: &str, branches: Vec<String>) -> Result<Info> {
    let repo: Value = serde_json::from_str(json).map_err(|e| e.to_string())?;
    let fields = FIELDS.iter().map(|&key| (key.to_string(), repo[key].clone())).collect();
    let organization = repo["owner"]["type"] == "Organization";
    Ok(Info { fields, role: role(&repo["permissions"]), organization, branches })
}

pub fn info(repo: &str, login: &str) -> Result<Info> {
    let repo = check_repo(repo)?;
    let json = call(login, "GET", &format!("repos/{repo}"), None)?;
    let branches = list(login, &format!("repos/{repo}/branches?per_page=100"), ".[] | .name | tojson")?;
    parse_info(&json, branches)
}

fn check_patch(patch: &Map<String, Value>) -> Result<()> {
    match patch.keys().find(|key| !FIELDS.contains(&key.as_str())) {
        Some(key) => Err(format!("E:errBadConfig|{key}")),
        None => Ok(()),
    }
}

pub fn update(repo: &str, login: &str, patch: Map<String, Value>) -> Result<()> {
    check_patch(&patch)?;
    let path = format!("repos/{}", check_repo(repo)?);
    call(login, "PATCH", &path, Some(&Value::Object(patch))).map(|_| ())
}

/// Việc không quay lại được: người dùng phải gõ đúng tên repo.
fn check_typed<'a>(repo: &'a str, typed: &str) -> Result<&'a str> {
    if typed != repo {
        return Err("E:errConfirmName".into());
    }
    check_repo(repo)
}

pub fn transfer(repo: &str, login: &str, owner: &str, typed: &str) -> Result<()> {
    let repo = check_typed(repo, typed)?;
    let body = serde_json::json!({ "new_owner": accounts::check_login(owner)? });
    call(login, "POST", &format!("repos/{repo}/transfer"), Some(&body)).map(|_| ())
}

pub fn delete(repo: &str, login: &str, typed: &str) -> Result<()> {
    let repo = check_typed(repo, typed)?;
    call(login, "DELETE", &format!("repos/{repo}"), None).map(|_| ())
}
