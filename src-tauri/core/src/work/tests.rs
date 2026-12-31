use std::path::PathBuf;

use super::*;

pub(super) fn repo(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("switch-work-{name}-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    for args in [
        &["init", "-q", "-b", "main"][..],
        &["config", "user.name", "An"],
        &["config", "user.email", "an@x.com"],
    ] {
        git(&dir, args).unwrap();
    }
    dir
}

fn kinds(dir: &std::path::Path) -> Vec<(String, char, char)> {
    status(dir).unwrap().files.into_iter().map(|f| (f.path, f.index, f.work)).collect()
}

#[test]
fn commits_only_what_is_staged() {
    let dir = repo("commit");
    for file in ["a.txt", "c d.txt"] {
        std::fs::write(dir.join(file), format!("{file}\n")).unwrap();
    }
    stage(&dir, &["a.txt".into()], true).unwrap();
    assert_eq!(kinds(&dir), [("a.txt".into(), 'A', '.'), ("c d.txt".into(), '.', '?')]);
    stage(&dir, &["a.txt".into()], false).unwrap();
    assert_eq!(kinds(&dir)[0], ("a.txt".into(), '.', '?'));
    stage(&dir, &["a.txt".into()], true).unwrap();
    commit(&dir, "first", "", None).unwrap();
    assert_eq!(kinds(&dir), [("c d.txt".into(), '.', '?')]);
    assert!(diff(&dir, "c d.txt", false, true).unwrap().contains("+c d.txt"));
    std::fs::write(dir.join("a.txt"), "changed\n").unwrap();
    assert!(diff(&dir, "a.txt", false, false).unwrap().contains("+changed"));
    let at = |branch: &str, head: &str| Amend { branch: branch.into(), head: head.trim().into() };
    let head = git(&dir, &["rev-parse", "HEAD"]).unwrap();
    let branch = git(&dir, &["branch", "--show-current"]).unwrap();
    // Nhánh khác cùng trỏ vào commit này cũng không được sửa nhầm.
    for wrong in [at("other", &head), at(branch.trim(), "0000")] {
        assert_eq!(commit(&dir, "x", "", Some(&wrong)).unwrap_err(), "E:errHeadChanged");
    }
    commit(&dir, "renamed message", "", Some(&at(branch.trim(), &head))).unwrap();
    assert!(commit(&dir, "  ", "", None).is_err());
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn creates_and_switches_branches() {
    let dir = repo("branch");
    std::fs::write(dir.join("a.txt"), "a\n").unwrap();
    stage(&dir, &["a.txt".into()], true).unwrap();
    commit(&dir, "first", "", None).unwrap();
    switch_branch(&dir, "feature/x", true).unwrap();
    let now = status(&dir).unwrap();
    assert_eq!((now.branch.as_str(), now.branches.len(), now.author.name.as_str()), ("feature/x", 2, "An"));
    switch_branch(&dir, "main", false).unwrap();
    for bad in ["-c", "a b", "x..y"] {
        assert!(switch_branch(&dir, bad, true).unwrap_err().starts_with("E:errBadBranch"), "{bad}");
    }
    assert!(sync(&dir, "acme/web", "rm", "test", None).is_err());
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn rechecks_push_destination_after_selecting_a_clone() {
    let dir = repo("push-target");
    let full_name = "acme/web";
    let origin = "https://github.com/acme/web.git";
    git(&dir, &["config", "protocol.https.allow", "never"]).unwrap();
    git(&dir, &["commit", "-q", "--allow-empty", "-m", "first"]).unwrap();
    git(&dir, &["remote", "add", "origin", origin]).unwrap();
    git(&dir, &["update-ref", "refs/remotes/origin/main", "HEAD"]).unwrap();
    git(&dir, &["branch", "--set-upstream-to=origin/main", "main"]).unwrap();
    // Đích sai là repo tạm trên máy để kiểm tra không có ref nào được đẩy.
    let other = dir.join("other.git");
    git(&dir, &["init", "-q", "--bare", "other.git"]).unwrap();
    git(&dir, &["remote", "add", "other", "other.git"]).unwrap();
    git(&dir, &["config", "push.default", "current"]).unwrap();
    git(&dir, &["config", "remote.pushDefault", "origin"]).unwrap();
    crate::local::check_clone(&dir, full_name).unwrap();

    let blocked = || {
        assert_eq!(sync(&dir, full_name, "push", "test", None).unwrap_err(), "E:errPushTarget|acme/web");
        assert!(git(&other, &["for-each-ref"]).unwrap().is_empty());
    };
    git(&dir, &["config", "remote.pushDefault", "other"]).unwrap();
    blocked();
    git(&dir, &["config", "branch.main.pushRemote", "origin"]).unwrap();
    assert_eq!(crate::local::checked_push_target(&dir, full_name).unwrap(), "origin");
    git(&dir, &["config", "remote.pushDefault", "origin"]).unwrap();
    git(&dir, &["config", "branch.main.pushRemote", "other"]).unwrap();
    blocked();
    git(&dir, &["remote", "set-url", "--push", "other", origin]).unwrap();
    assert_eq!(crate::local::checked_push_target(&dir, full_name).unwrap(), "other");
    git(&dir, &["remote", "set-url", "--add", "--push", "other", "other.git"]).unwrap();
    blocked();
    git(&dir, &["remote", "set-url", "origin", "other.git"]).unwrap();
    assert_eq!(sync(&dir, full_name, "push", "test", None).unwrap_err(), "E:errNotClone|acme/web");
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn remote_transport_is_scoped_to_the_command() {
    let dir = repo("transport");
    let name = "acme/web";
    let ssh = "git@github.com:acme/web.git";
    git(&dir, &["remote", "add", "origin", ssh]).unwrap();
    for push in [false, true] {
        let rule = transport::rewrite(&dir, name, "origin", push).unwrap();
        assert_eq!(
            git(&dir, &["-c", &rule, "remote", "get-url", "origin"]).unwrap(),
            "https://github.com/acme/web.git"
        );
    }
    assert_eq!(git(&dir, &["remote", "get-url", "origin"]).unwrap(), ssh);
    git(&dir, &["remote", "set-url", "origin", "https://github.com/acme/web.git"]).unwrap();
    transport::rewrite(&dir, name, "origin", true).unwrap();
    git(&dir, &["remote", "set-url", "origin", "https://github.com/acme/other.git"]).unwrap();
    for action in ["pull", "fetch", "rebase"] {
        assert_eq!(sync(&dir, name, action, "test", None).unwrap_err(), "E:errNotClone|acme/web");
    }
    std::fs::remove_dir_all(dir).unwrap();
}
