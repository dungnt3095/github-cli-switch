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

fn kinds(dir: &std::path::Path) -> Vec<(String, char)> {
    status(dir).unwrap().files.into_iter().map(|f| (f.path, f.kind)).collect()
}

#[test]
fn commits_only_selected_files_including_deletes_and_renames() {
    let dir = repo("commit");
    for file in ["a.txt", "b.txt", "c d.txt"] {
        std::fs::write(dir.join(file), format!("{file}\n")).unwrap();
    }
    assert_eq!(kinds(&dir).len(), 3);
    commit(&dir, &["a.txt".into(), "b.txt".into()], false, "first").unwrap();
    assert_eq!(kinds(&dir), [("c d.txt".to_string(), '?')]);

    std::fs::remove_file(dir.join("a.txt")).unwrap();
    git(&dir, &["mv", "b.txt", "e.txt"]).unwrap();
    let changes = status(&dir).unwrap().files;
    let renamed = changes.iter().find(|f| f.kind == 'R').unwrap();
    assert_eq!((renamed.path.as_str(), renamed.from.as_deref()), ("e.txt", Some("b.txt")));
    commit(&dir, &["a.txt".into(), "e.txt".into(), "b.txt".into()], false, "second").unwrap();
    assert_eq!(kinds(&dir), [("c d.txt".to_string(), '?')]);
    assert!(diff(&dir, "c d.txt", true).unwrap().contains("+c d.txt"));
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn creates_and_switches_branches() {
    let dir = repo("branch");
    std::fs::write(dir.join("a.txt"), "a\n").unwrap();
    commit(&dir, &["a.txt".into()], true, "first").unwrap();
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
