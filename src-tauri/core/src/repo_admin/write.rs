//! Các thay đổi nhỏ. Mỗi loại dựng đường dẫn cố định, giao diện không gọi được API tuỳ ý.
use serde::Deserialize;
use serde_json::{json, Value};

use super::api::call;
use super::check_repo;
use super::read::{env_path, protection_path};
use crate::Result;

#[derive(Debug, Deserialize, serde::Serialize)]
pub struct Reviewer {
    #[serde(rename = "type")]
    pub kind: String,
    pub id: u64,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum Write {
    AddKey { title: String, key: String, read_only: bool },
    DeleteKey { id: u64 },
    AddHook { url: String, secret: String, all_events: bool },
    DeleteHook { id: u64 },
    PingHook { id: u64 },
    Protect { branch: String, reviews: Option<u8>, enforce_admins: bool },
    Unprotect { branch: String },
    EnforceAdmins { branch: String, on: bool },
    Reviews { branch: String, count: u8 },
    DisableReviews { branch: String },
    EnvRules { env: String, wait_timer: u32, reviewers: Vec<Reviewer>, self_review: bool, branches: String },
    AddBranchPolicy { env: String, name: String },
    DeleteBranchPolicy { env: String, id: u64 },
    ActionsEnabled { enabled: bool, allowed: String },
    Workflow { permissions: String, approve: bool },
    EnablePages { branch: String, path: String },
    DisablePages,
    Alerts { on: bool },
    Fixes { on: bool },
    SecretScanning { on: bool },
}

type Request = (&'static str, String, Option<Value>);

fn switch(on: bool) -> &'static str {
    if on {
        "PUT"
    } else {
        "DELETE"
    }
}

fn env_rules(wait: u32, reviewers: Vec<Reviewer>, self_review: bool, branches: &str) -> Value {
    let policy = match branches {
        "protected" => json!({ "protected_branches": true, "custom_branch_policies": false }),
        "custom" => json!({ "protected_branches": false, "custom_branch_policies": true }),
        _ => Value::Null,
    };
    let prevent = !reviewers.is_empty() && !self_review;
    json!({ "wait_timer": wait, "reviewers": reviewers, "prevent_self_review": prevent,
        "deployment_branch_policy": policy })
}

fn request(repo: &str, change: Write) -> Result<Request> {
    let of = |tail: &str| format!("repos/{repo}/{tail}");
    Ok(match change {
        Write::AddKey { title, key, read_only } => {
            ("POST", of("keys"), Some(json!({ "title": title, "key": key, "read_only": read_only })))
        }
        Write::DeleteKey { id } => ("DELETE", of(&format!("keys/{id}")), None),
        Write::AddHook { url, secret, all_events } => {
            let mut config = json!({ "url": url, "content_type": "json" });
            if !secret.is_empty() {
                config["secret"] = secret.into();
            }
            let events = [if all_events { "*" } else { "push" }];
            ("POST", of("hooks"), Some(json!({ "config": config, "events": events, "active": true })))
        }
        Write::DeleteHook { id } => ("DELETE", of(&format!("hooks/{id}")), None),
        Write::PingHook { id } => ("POST", of(&format!("hooks/{id}/pings")), None),
        Write::Protect { branch, reviews, enforce_admins } => {
            let reviews = reviews.map(|n| json!({ "required_approving_review_count": n.min(6) }));
            let body = json!({ "required_status_checks": null, "enforce_admins": enforce_admins,
                "required_pull_request_reviews": reviews, "restrictions": null });
            ("PUT", protection_path(repo, &branch)?, Some(body))
        }
        Write::Unprotect { branch } => ("DELETE", protection_path(repo, &branch)?, None),
        // Sửa từng phần qua đường dẫn con: PUT cả khối sẽ xoá mất các luật giao diện không hiện.
        Write::EnforceAdmins { branch, on } => {
            let path = format!("{}/enforce_admins", protection_path(repo, &branch)?);
            (if on { "POST" } else { "DELETE" }, path, None)
        }
        Write::Reviews { branch, count } => {
            let path = format!("{}/required_pull_request_reviews", protection_path(repo, &branch)?);
            ("PATCH", path, Some(json!({ "required_approving_review_count": count.min(6) })))
        }
        Write::DisableReviews { branch } => {
            let path = format!("{}/required_pull_request_reviews", protection_path(repo, &branch)?);
            ("DELETE", path, None)
        }
        Write::EnvRules { env, wait_timer, reviewers, self_review, branches } => {
            let body = env_rules(wait_timer, reviewers, self_review, &branches);
            ("PUT", env_path(repo, &env)?, Some(body))
        }
        Write::AddBranchPolicy { env, name } => {
            let path = format!("{}/deployment-branch-policies", env_path(repo, &env)?);
            ("POST", path, Some(json!({ "name": name })))
        }
        Write::DeleteBranchPolicy { env, id } => {
            ("DELETE", format!("{}/deployment-branch-policies/{id}", env_path(repo, &env)?), None)
        }
        Write::ActionsEnabled { enabled, allowed } => {
            let mut body = json!({ "enabled": enabled });
            if enabled {
                body["allowed_actions"] = allowed.into();
            }
            ("PUT", of("actions/permissions"), Some(body))
        }
        Write::Workflow { permissions, approve } => {
            let body = json!({ "default_workflow_permissions": permissions,
                "can_approve_pull_request_reviews": approve });
            ("PUT", of("actions/permissions/workflow"), Some(body))
        }
        Write::EnablePages { branch, path } => {
            ("POST", of("pages"), Some(json!({ "source": { "branch": branch, "path": path } })))
        }
        Write::DisablePages => ("DELETE", of("pages"), None),
        Write::Alerts { on } => (switch(on), of("vulnerability-alerts"), None),
        Write::Fixes { on } => (switch(on), of("automated-security-fixes"), None),
        Write::SecretScanning { on } => {
            let status = if on { "enabled" } else { "disabled" };
            let body = json!({ "security_and_analysis": { "secret_scanning": { "status": status } } });
            ("PATCH", format!("repos/{repo}"), Some(body))
        }
    })
}

pub fn write(repo: &str, login: &str, change: Write) -> Result<()> {
    let creating = matches!(change, Write::Protect { .. });
    let (method, path, body) = request(check_repo(repo)?, change)?;
    // PUT thay thế cả bộ luật. Dừng nếu người khác đã bật bảo vệ từ lúc mở trang.
    if creating && !super::read::protection(login, &path)?.is_null() {
        return Err("E:errProtectionChanged".into());
    }
    call(login, method, &path, body.as_ref()).map(|_| ())
}

#[cfg(test)]
mod tests;
