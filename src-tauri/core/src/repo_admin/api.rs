//! Gọi GitHub REST API qua `gh api` bằng token của tài khoản đang chọn.
use serde::de::DeserializeOwned;
use serde_json::Value;

use crate::process::{exec, run_input, Output};
use crate::{accounts, Result};

/// gh gợi ý lệnh `gh auth refresh -s <quyền>` khi token thiếu quyền.
fn missing_scope(stderr: &str) -> Option<&str> {
    if !stderr.contains("gh auth refresh") {
        return None;
    }
    let (_, rest) = stderr.split_once(" -s ")?;
    rest.split_whitespace().next()
}

/// `gh api` chỉ in "Validation Failed" ra stderr, lý do cụ thể nằm trong JSON ở stdout.
pub(crate) fn api_error(out: &Output) -> String {
    if let Some(scope) = missing_scope(&out.stderr) {
        return format!("E:errNeedScope|{scope}");
    }
    let body: Value = serde_json::from_str(&out.stdout).unwrap_or_default();
    let details = body["errors"].as_array().into_iter().flatten();
    let details: Vec<&str> = details.filter_map(|e| e["message"].as_str().or_else(|| e.as_str())).collect();
    let first = out.stderr.lines().next().unwrap_or_default();
    match details.is_empty() {
        true => first.into(),
        false => format!("{first}: {}", details.join("; ")),
    }
}

pub(crate) fn call(login: &str, method: &str, path: &str, body: Option<&Value>) -> Result<String> {
    let token = accounts::token_for(login)?;
    let mut args = vec!["api", "--method", method, path];
    let out = match body {
        Some(body) => {
            args.extend(["--input", "-"]);
            run_input("gh", &args, Some(&token), &body.to_string())?
        }
        None => exec("gh", &args, Some(&token))?,
    };
    if out.code == Some(0) {
        Ok(out.stdout)
    } else {
        Err(api_error(&out))
    }
}

/// Đọc hết các trang của một danh sách; `filter` là biểu thức jq cho ra mỗi mục một dòng JSON.
pub(crate) fn list<T: DeserializeOwned>(login: &str, path: &str, filter: &str) -> Result<Vec<T>> {
    let token = accounts::token_for(login)?;
    let out = exec("gh", &["api", "--paginate", path, "--jq", filter], Some(&token))?;
    if out.code != Some(0) {
        return Err(api_error(&out));
    }
    out.stdout.lines().map(|line| serde_json::from_str(line).map_err(|e| e.to_string())).collect()
}
