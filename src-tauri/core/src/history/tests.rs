use super::*;
use crate::work::{commit, stage, status};

#[test]
fn reads_history_stashes_and_tags() {
    let dir = std::env::temp_dir().join(format!("switch-history-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    for args in [
        &["init", "-q", "-b", "main"][..],
        &["config", "user.name", "An"],
        &["config", "user.email", "an@x.com"],
    ] {
        git(&dir, args).unwrap();
    }
    assert!(log(&dir, "").unwrap().is_empty());
    std::fs::write(dir.join("a b.txt"), "1\n").unwrap();
    stage(&dir, &["a b.txt".into()], true).unwrap();
    commit(&dir, "first", "details", false).unwrap();
    std::fs::write(dir.join("a b.txt"), "2\n").unwrap();
    stage(&dir, &["a b.txt".into()], true).unwrap();
    commit(&dir, "second", "", false).unwrap();

    let commits = log(&dir, "").unwrap();
    assert_eq!((commits.len(), commits[1].body.as_str()), (2, "details"));
    assert_eq!(commits[0].parents, [commits[1].hash.clone()]);
    assert_eq!(commit_files(&dir, &commits[0].hash).unwrap()[0].path, "a b.txt");
    assert!(commit_diff(&dir, &commits[0].hash, "a b.txt").unwrap().contains("+2"));
    assert!(commit_files(&dir, "--all").is_err());
    assert!(log(&dir, "--all").is_err());

    std::fs::write(dir.join("new.txt"), "x\n").unwrap();
    stash(&dir, "push", 0, "wip").unwrap();
    tag(&dir, "v1", false).unwrap();
    let now = refs(&dir).unwrap();
    assert_eq!((now.tags, now.stashes.len()), (vec!["v1".to_string()], 1));
    assert!(status(&dir).unwrap().files.is_empty());
    stash(&dir, "pop", 0, "").unwrap();
    assert_eq!(status(&dir).unwrap().files.len(), 1);
    tag(&dir, "v1", true).unwrap();
    assert!(refs(&dir).unwrap().tags.is_empty());
    std::fs::remove_dir_all(dir).unwrap();
}
