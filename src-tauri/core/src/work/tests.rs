use std::path::PathBuf;

use super::*;

fn repo(name: &str) -> PathBuf {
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
    commit(&dir, "first", "", false).unwrap();
    assert_eq!(kinds(&dir), [("c d.txt".into(), '.', '?')]);
    assert!(diff(&dir, "c d.txt", false, true).unwrap().contains("+c d.txt"));
    std::fs::write(dir.join("a.txt"), "changed\n").unwrap();
    assert!(diff(&dir, "a.txt", false, false).unwrap().contains("+changed"));
    commit(&dir, "renamed message", "", true).unwrap();
    assert!(commit(&dir, "  ", "", false).is_err());
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn creates_and_switches_branches() {
    let dir = repo("branch");
    std::fs::write(dir.join("a.txt"), "a\n").unwrap();
    stage(&dir, &["a.txt".into()], true).unwrap();
    commit(&dir, "first", "", false).unwrap();
    switch_branch(&dir, "feature/x", true).unwrap();
    let now = status(&dir).unwrap();
    assert_eq!((now.branch.as_str(), now.branches.len(), now.author.name.as_str()), ("feature/x", 2, "An"));
    switch_branch(&dir, "main", false).unwrap();
    for bad in ["-c", "a b", "x..y"] {
        assert!(switch_branch(&dir, bad, true).unwrap_err().starts_with("E:errBadBranch"), "{bad}");
    }
    assert!(sync(&dir, "rm", None).is_err());
    std::fs::remove_dir_all(dir).unwrap();
}
