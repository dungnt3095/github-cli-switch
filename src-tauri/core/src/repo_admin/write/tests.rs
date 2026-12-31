use super::*;

fn parse(json: &str) -> Request {
    request("a/b", serde_json::from_str(json).unwrap()).unwrap()
}

#[test]
fn builds_requests_from_the_ui_shape() {
    let (method, path, body) = parse(r#"{"kind":"addKey","title":"t","key":"k","readOnly":true}"#);
    assert_eq!((method, path.as_str()), ("POST", "repos/a/b/keys"));
    assert_eq!(body.unwrap()["read_only"], true);
    let (method, path, _) = parse(r#"{"kind":"enforceAdmins","branch":"feature/x","on":false}"#);
    assert_eq!(method, "DELETE");
    assert_eq!(path, "repos/a/b/branches/feature%2Fx/protection/enforce_admins");
    let rules = r#"{"kind":"envRules","env":"prod","waitTimer":5,"reviewers":[],
        "selfReview":false,"branches":"all"}"#;
    let body = parse(rules).2.unwrap();
    assert_eq!(body["wait_timer"], 5);
    assert_eq!(body["prevent_self_review"], false);
    assert!(body["deployment_branch_policy"].is_null());
}

#[test]
fn zero_approvals_preserves_the_pr_requirement() {
    let (method, path, body) = parse(r#"{"kind":"reviews","branch":"main","count":0}"#);
    assert_eq!(method, "PATCH");
    assert_eq!(body.unwrap(), json!({"required_approving_review_count":0}));
    assert_eq!(parse(r#"{"kind":"disableReviews","branch":"main"}"#), ("DELETE", path, None));
    let create = parse(r#"{"kind":"protect","branch":"main","reviews":0,"enforceAdmins":true}"#);
    assert_eq!(create.2.unwrap()["required_pull_request_reviews"]["required_approving_review_count"], 0);
    assert!(serde_json::from_str::<Write>(r#"{"kind":"reviews","branch":"main","count":null}"#).is_err());
}
