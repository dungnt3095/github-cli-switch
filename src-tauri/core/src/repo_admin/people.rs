//! Người cộng tác trực tiếp và lời mời đang chờ.
use serde::{Deserialize, Serialize};
use serde_json::json;

use super::api::{call, list};
use super::check_repo;
use crate::{accounts, Result};

const ROLES: [&str; 5] = ["pull", "triage", "push", "maintain", "admin"];

#[derive(Debug, Serialize, Deserialize)]
pub struct Person {
    pub login: String,
    pub role: String,
    /// Mã lời mời; không có nghĩa là đã tham gia.
    #[serde(default)]
    pub invitation: Option<u64>,
}

pub fn people(repo: &str, login: &str) -> Result<Vec<Person>> {
    let repo = check_repo(repo)?;
    let mut all: Vec<Person> = list(
        login,
        &format!("repos/{repo}/collaborators?affiliation=direct&per_page=100"),
        ".[] | {login, role: .role_name}",
    )?;
    // Người không phải admin không xem được lời mời.
    let invited = list::<Person>(
        login,
        &format!("repos/{repo}/invitations?per_page=100"),
        ".[] | {login: .invitee.login, role: .permissions, invitation: .id}",
    );
    all.extend(invited?);
    Ok(all)
}

/// Thêm người mới, hoặc đổi vai trò người đã có. Repo cá nhân thì GitHub bỏ qua `role`.
pub fn invite(repo: &str, login: &str, user: &str, role: &str) -> Result<()> {
    if !ROLES.contains(&role) {
        return Err("E:errBadAction".into());
    }
    let path = format!("repos/{}/collaborators/{}", check_repo(repo)?, accounts::check_login(user)?);
    call(login, "PUT", &path, Some(&json!({ "permission": role }))).map(|_| ())
}

pub fn uninvite(repo: &str, login: &str, user: &str, invitation: Option<u64>) -> Result<()> {
    let repo = check_repo(repo)?;
    let path = match invitation {
        Some(id) => format!("repos/{repo}/invitations/{id}"),
        None => format!("repos/{repo}/collaborators/{}", accounts::check_login(user)?),
    };
    call(login, "DELETE", &path, None).map(|_| ())
}
