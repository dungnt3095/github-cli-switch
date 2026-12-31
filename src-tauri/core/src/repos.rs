//! Danh sách repo mà một tài khoản thấy được (kể cả repo của org).
use crate::process::run;
use crate::{accounts, Repo, Result};

fn parse(lines: &str) -> Result<Vec<Repo>> {
    lines.lines().map(|line| serde_json::from_str(line).map_err(|e| e.to_string())).collect()
}

pub fn list(login: &str) -> Result<Vec<Repo>> {
    let out = run(
        "gh",
        &[
            "api",
            "--paginate",
            "user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member",
            "--jq",
            ".[] | {fullName: .full_name, description, private, fork, archived, canPush: (.permissions.push == true), url: .html_url}",
        ],
        Some(&accounts::token_for(login)?),
    )?;
    parse(&out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_gh_output() {
        let line =
            r#"{"fullName":"a/b","description":null,"private":true,"fork":false,"archived":false,"url":"u"}"#;
        assert_eq!(parse(line).unwrap()[0].full_name, "a/b");
        assert!(parse("").unwrap().is_empty());
    }

    // Đọc thật từ gh/git trên máy, không thay đổi gì. Chạy: cargo test -p switch-core -- --ignored --nocapture
    #[test]
    #[ignore]
    fn reads_real_accounts() {
        println!("git: {:?}", crate::git::global_identity().unwrap());
        for a in accounts::list().unwrap() {
            println!("{} (active={}): {} repo", a.login, a.active, list(&a.login).unwrap().len());
        }
    }
}
