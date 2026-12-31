use super::actions::{check_name, encode};
use super::api::api_error;
use super::*;
use crate::process::Output;

#[test]
fn rejects_paths_and_flags() {
    assert!(check_repo("an/app.js").is_ok());
    for bad in ["an", "a/b/c", "../x", "a/..", "-a/b", "a/b?x=1"] {
        assert!(check_repo(bad).is_err(), "{bad}");
    }
    assert!(check_name("API_KEY_2").is_ok());
    for bad in ["", "2X", "a-b", "GITHUB_TOKEN", "a/../b"] {
        assert!(check_name(bad).is_err(), "{bad}");
    }
    assert_eq!(encode("prod /eu"), "prod%20%2Feu");
}

#[test]
fn reads_role_and_only_editable_fields() {
    let json = r#"{"description":"d","secret_thing":1,"owner":{"type":"Organization"},
        "permissions":{"admin":false,"maintain":false,"push":true}}"#;
    let info = parse_info(json, vec![]).unwrap();
    assert_eq!((info.role, info.organization), ("write", true));
    assert_eq!(info.fields["description"], "d");
    assert!(!info.fields.contains_key("secret_thing"));
}

// Chỉ thử phần chặn trước khi gọi mạng: các hàm này sửa repo thật.
#[test]
fn dangerous_actions_need_the_exact_name() {
    assert!(delete("a/b", "x", "a/B").is_err());
    assert!(transfer("a/b", "x", "y", "").is_err());
    let patch = serde_json::from_str(r#"{"name":"other"}"#).unwrap();
    assert!(update("a/b", "x", patch).is_err());
}

#[test]
fn explains_api_errors() {
    let out =
        |stdout: &str, stderr: &str| Output { code: Some(1), stdout: stdout.into(), stderr: stderr.into() };
    let failed = out(r#"{"errors":[{"message":"name taken"}]}"#, "gh: Validation Failed (HTTP 422)");
    assert_eq!(api_error(&failed), "gh: Validation Failed (HTTP 422): name taken");
    let scope = out("", "gh: Must have admin rights\nrun: gh auth refresh -s delete_repo");
    assert_eq!(api_error(&scope), "E:errNeedScope|delete_repo");
}
