//! Danh sách pull request, issue, workflow run và release của một repo, lấy qua gh.
use serde::Serialize;
use serde_json::Value;

use crate::process::run;
use crate::{accounts, Result};

#[derive(Debug, Serialize)]
pub struct Item {
    /// Mã lượt chạy, chỉ có với Actions.
    pub id: u64,
    pub title: String,
    pub meta: String,
    pub state: String,
    pub date: String,
    pub url: String,
}

fn text(value: &Value, key: &str) -> String {
    value[key].as_str().unwrap_or_default().to_string()
}

fn item(kind: &str, repo: &str, v: &Value) -> Item {
    let number = v["number"].as_u64().unwrap_or(0);
    let author = v["author"]["login"].as_str().unwrap_or_default();
    match kind {
        "actions" => Item {
            id: v["databaseId"].as_u64().unwrap_or(0),
            title: text(v, "displayTitle"),
            meta: text(v, "workflowName"),
            state: Some(text(v, "conclusion")).filter(|c| !c.is_empty()).unwrap_or_else(|| text(v, "status")),
            date: text(v, "createdAt"),
            url: text(v, "url"),
        },
        "releases" => Item {
            id: 0,
            title: text(v, "name"),
            meta: text(v, "tagName"),
            state: if v["isDraft"] == true { "draft".into() } else { String::new() },
            date: text(v, "createdAt"),
            url: format!("https://github.com/{repo}/releases/tag/{}", text(v, "tagName")),
        },
        _ => Item {
            id: 0,
            title: text(v, "title"),
            meta: format!("#{number} · {author}"),
            state: text(v, "state").to_lowercase(),
            date: text(v, "updatedAt"),
            url: text(v, "url"),
        },
    }
}

fn parse(kind: &str, repo: &str, json: &str) -> Result<Vec<Item>> {
    let values: Vec<Value> = serde_json::from_str(json).map_err(|e| e.to_string())?;
    Ok(values.iter().map(|v| item(kind, repo, v)).collect())
}

/// PR hoặc issue đang mở có liên quan đến tài khoản, trên mọi repo.
fn mine(kind: &str, login: &str) -> Result<Vec<Item>> {
    let command = if kind == "myPulls" { "prs" } else { "issues" };
    let fields = "number,title,state,author,updatedAt,url,repository";
    let args = ["search", command, "--involves", "@me", "--state", "open", "-L", "50", "--json", fields];
    parse_mine(&run("gh", &args, Some(&accounts::token_for(login)?))?)
}

fn parse_mine(json: &str) -> Result<Vec<Item>> {
    let values: Vec<Value> = serde_json::from_str(json).map_err(|e| e.to_string())?;
    let with_repo = |v: &Value| {
        let mut found = item("pulls", "", v);
        let repo = v["repository"]["nameWithOwner"].as_str().unwrap_or_default();
        found.meta = format!("{repo} {}", found.meta);
        found
    };
    Ok(values.iter().map(with_repo).collect())
}

pub fn list(kind: &str, repo: &str, login: &str) -> Result<Vec<Item>> {
    if matches!(kind, "myPulls" | "myIssues") {
        return mine(kind, login);
    }
    let (command, fields) = match kind {
        "pulls" => ("pr", "number,title,state,author,updatedAt,url"),
        "issues" => ("issue", "number,title,state,author,updatedAt,url"),
        "actions" => ("run", "databaseId,displayTitle,workflowName,status,conclusion,createdAt,url"),
        "releases" => ("release", "name,tagName,isDraft,createdAt"),
        _ => return Err("E:errBadAction".into()),
    };
    let args = [command, "list", "-R", repo, "-L", "50", "--json", fields];
    parse(kind, repo, &run("gh", &args, Some(&accounts::token_for(login)?))?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_the_repo_in_cross_repo_results() {
        let json = r#"[{"number":3,"title":"t","state":"open","author":{"login":"an"},
            "repository":{"nameWithOwner":"a/b"}}]"#;
        assert_eq!(parse_mine(json).unwrap()[0].meta, "a/b #3 · an");
    }

    #[test]
    fn normalizes_each_kind() {
        let pr = r#"[{"number":7,"title":"Fix","state":"OPEN","author":{"login":"an"},"updatedAt":"d","url":"u"}]"#;
        let got = &parse("pulls", "a/b", pr).unwrap()[0];
        assert_eq!((got.meta.as_str(), got.state.as_str()), ("#7 · an", "open"));
        let run = r#"[{"displayTitle":"CI","workflowName":"ci","status":"in_progress","conclusion":""}]"#;
        assert_eq!(parse("actions", "a/b", run).unwrap()[0].state, "in_progress");
        let release = r#"[{"name":"v1","tagName":"v1","isDraft":false}]"#;
        assert!(parse("releases", "a/b", release).unwrap()[0].url.ends_with("a/b/releases/tag/v1"));
    }
}
