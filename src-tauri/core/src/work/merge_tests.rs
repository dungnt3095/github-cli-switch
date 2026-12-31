use super::{commit, git, merge, stage, switch_branch, sync};

#[test]
fn merges_cleanly_and_aborts_on_conflict() {
    let dir = std::env::temp_dir().join(format!("switch-merge-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    git(&dir, &["init", "-q", "-b", "main"]).unwrap();
    git(&dir, &["config", "user.name", "T"]).unwrap();
    git(&dir, &["config", "user.email", "t@x.test"]).unwrap();
    let save = |file: &str, text: &str| {
        std::fs::write(dir.join(file), text).unwrap();
        stage(&dir, &[file.into()], true).unwrap();
        commit(&dir, text, "", None).unwrap();
    };
    save("a.txt", "base");
    switch_branch(&dir, "clean", true).unwrap();
    save("b.txt", "new");
    switch_branch(&dir, "clash", true).unwrap();
    save("a.txt", "theirs");
    switch_branch(&dir, "main", false).unwrap();
    save("a.txt", "ours");

    merge(&dir, "clean").unwrap();
    assert!(dir.join("b.txt").exists());
    assert_eq!(merge(&dir, "clash").unwrap_err(), "E:errMergeConflict|clash");
    assert_eq!(std::fs::read_to_string(dir.join("a.txt")).unwrap(), "ours");
    assert!(git(&dir, &["status", "--porcelain"]).unwrap().is_empty());
    assert!(merge(&dir, "-x").is_err());

    // Người dùng đang tự sửa xung đột thì app không được huỷ.
    assert!(git(&dir, &["merge", "clash"]).is_err());
    std::fs::write(dir.join("a.txt"), "resolved by hand").unwrap();
    assert_eq!(merge(&dir, "clash").unwrap_err(), "E:errMergeInProgress");
    assert_eq!(std::fs::read_to_string(dir.join("a.txt")).unwrap(), "resolved by hand");
    git(&dir, &["merge", "--abort"]).unwrap();
    assert!(git(&dir, &["rebase", "clash"]).is_err());
    assert_eq!(sync(&dir, "acme/web", "rebase", "test", None).unwrap_err(), "E:errRebaseInProgress");
    assert!(dir.join(".git/rebase-merge").is_dir());
    std::fs::remove_dir_all(dir).unwrap();
}
