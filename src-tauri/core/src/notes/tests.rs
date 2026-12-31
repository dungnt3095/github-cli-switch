use super::*;

fn folder(tag: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("switch-notes-{tag}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn saves_reads_and_refuses_to_overwrite_changes() {
    let dir = folder("save");
    save(&dir, "plan.md", "one", None).unwrap();
    assert_eq!(read(&dir, "plan.md").unwrap(), "one");
    assert!(save(&dir, "plan.md", "x", None).unwrap_err().starts_with("E:errNoteExists"));
    save(&dir, "plan.md", "two", Some("one")).unwrap();
    assert!(save(&dir, "plan.md", "x", Some("one")).unwrap_err().starts_with("E:errNoteChanged"));
    fs::write(dir.join("other.txt"), "no").unwrap();
    assert_eq!(list(&dir).unwrap().iter().map(|n| &n.name[..]).collect::<Vec<_>>(), ["plan.md"]);
    fs::remove_dir_all(dir).unwrap();
}

#[test]
fn rejects_names_that_leave_the_folder() {
    let dir = folder("name");
    for name in ["../a.md", "a/b.md", ".hidden.md", "a.txt", "a\\b.md"] {
        assert!(save(&dir, name, "x", None).is_err(), "{name}");
    }
    fs::remove_dir_all(dir).unwrap();
}
