//! Đọc từng mục cài đặt; trả nguyên JSON của GitHub, `null` nghĩa là chưa bật.
use serde::Deserialize;
use serde_json::{json, Value};

use super::actions::{check_env, encode};
use super::api::call;
use super::check_repo;
use crate::{accounts, Result};

#[derive(Debug, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum Read {
    Teams,
    Environments,
    BranchPolicies { env: String },
    Deployments { env: String },
    User { name: String },
    Protection { branch: String },
    BranchRules { branch: String },
    Rulesets,
    Keys,
    Hooks,
    Actions,
    Pages,
    Security,
}

pub(super) fn env_path(repo: &str, env: &str) -> Result<String> {
    Ok(format!("repos/{repo}/environments/{}", encode(check_env(env)?)))
}

pub(super) fn protection_path(repo: &str, branch: &str) -> Result<String> {
    if branch.is_empty() {
        return Err("E:errBadAction".into());
    }
    Ok(format!("repos/{repo}/branches/{}/protection", encode(branch)))
}

fn get(login: &str, path: &str) -> Result<Value> {
    let out = call(login, "GET", path, None)?;
    match out.is_empty() {
        true => Ok(json!({})),
        false => serde_json::from_str(&out).map_err(|e| e.to_string()),
    }
}

pub(super) fn protection(login: &str, path: &str) -> Result<Value> {
    match get(login, path) {
        Err(error) if error.contains("Branch not protected (HTTP 404)") => Ok(Value::Null),
        result => result,
    }
}

/// 404 ở đây là "chưa bật", không phải lỗi.
fn optional(login: &str, path: &str) -> Result<Value> {
    match get(login, path) {
        Err(error) if error.contains("HTTP 404") => Ok(Value::Null),
        other => other,
    }
}

/// Mỗi lần triển khai phải hỏi thêm trạng thái mới nhất nên chỉ lấy vài cái gần đây.
fn deployments(repo: &str, login: &str, env: &str) -> Result<Value> {
    let path = format!("repos/{repo}/deployments?per_page=8&environment={}", encode(check_env(env)?));
    let mut all = get(login, &path)?;
    for item in all.as_array_mut().into_iter().flatten() {
        if let Some(id) = item["id"].as_u64() {
            let statuses = get(login, &format!("repos/{repo}/deployments/{id}/statuses?per_page=1"))?;
            item["latest"] = statuses[0].clone();
        }
    }
    Ok(all)
}

fn security(repo: &str, login: &str) -> Result<Value> {
    let alerts = !optional(login, &format!("repos/{repo}/vulnerability-alerts"))?.is_null();
    let fixes = optional(login, &format!("repos/{repo}/automated-security-fixes"))?;
    let info = get(login, &format!("repos/{repo}"))?;
    Ok(json!({
        "alerts": alerts,
        "fixes": fixes["enabled"] == true,
        "scanning": info["security_and_analysis"]["secret_scanning"]["status"],
    }))
}

pub fn read(repo: &str, login: &str, what: Read) -> Result<Value> {
    let repo = check_repo(repo)?;
    let of = |tail: &str| format!("repos/{repo}/{tail}");
    match what {
        Read::Teams => get(login, &of("teams?per_page=100")),
        Read::Environments => Ok(get(login, &of("environments?per_page=100"))?["environments"].take()),
        Read::BranchPolicies { env } => {
            let path = format!("{}/deployment-branch-policies", env_path(repo, &env)?);
            Ok(get(login, &path)?["branch_policies"].take())
        }
        Read::Deployments { env } => deployments(repo, login, &env),
        Read::User { name } => get(login, &format!("users/{}", accounts::check_login(&name)?)),
        Read::Protection { branch } => protection(login, &protection_path(repo, &branch)?),
        Read::BranchRules { branch } => {
            get(login, &of(&format!("rules/branches/{}?per_page=100", encode(&branch))))
        }
        Read::Rulesets => get(login, &of("rulesets?per_page=100")),
        Read::Keys => get(login, &of("keys?per_page=100")),
        Read::Hooks => get(login, &of("hooks?per_page=100")),
        Read::Actions => {
            let mut actions = get(login, &of("actions/permissions"))?;
            // Actions bị tắt thì GitHub không cho đọc quyền của workflow.
            actions["workflow"] = get(login, &of("actions/permissions/workflow")).unwrap_or_default();
            Ok(actions)
        }
        Read::Pages => optional(login, &of("pages")),
        Read::Security => security(repo, login),
    }
}

fn require_push(info: &Value) -> Result<()> {
    if info["archived"] != false || info["permissions"]["push"] != true {
        return Err("E:errNoPush".into());
    }
    Ok(())
}

/// Kiểm tra trước khi thay đổi bản local. GitHub vẫn xét quyền khi push.
pub(crate) fn push_protected(repo: &str, login: &str, branch: &str) -> Result<bool> {
    let path = format!("repos/{}", check_repo(repo)?);
    require_push(&get(login, &path)?)?;
    let name = encode(branch);
    let info = optional(login, &format!("{path}/branches/{name}"))?;
    if let Some(protected) = info["protected"].as_bool() {
        return Ok(protected);
    }
    // Nhánh mới cũng có thể nằm trong phạm vi một ruleset.
    let rules = get(login, &format!("{path}/rules/branches/{name}"))?;
    Ok(rules.as_array().is_none_or(|items| !items.is_empty()))
}

#[cfg(test)]
#[test]
fn only_writable_repositories_allow_push() {
    for value in [
        json!({}),
        json!({"archived":false,"permissions":{"pull":true,"triage":true}}),
        json!({"archived":true,"permissions":{"push":true}}),
    ] {
        assert!(require_push(&value).is_err());
    }
    assert!(require_push(&json!({"archived":false,"permissions":{"push":true}})).is_ok());
}
