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
    fs::remove_file(dir.join("plan.md")).unwrap();
    assert!(save(&dir, "plan.md", "x", Some("two")).unwrap_err().starts_with("E:errNoteChanged"));
    assert!(!dir.join("plan.md").exists());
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

#[test]
fn never_overwrites_what_it_cannot_reopen() {
    let dir = std::env::temp_dir().join(format!("switch-notes-safe-{}", std::process::id()));
    fs::create_dir_all(&dir).unwrap();
    let big = "a".repeat(MAX_BYTES as usize + 1);
    assert!(save(&dir, "big.md", &big, None).unwrap_err().starts_with("E:errNoteTooBig"));
    assert!(!dir.join("big.md").exists());
    fs::write(dir.join("latin.md"), [0xff, 0xfe, b'a']).unwrap();
    assert!(save(&dir, "latin.md", "x", None).unwrap_err().starts_with("E:errNoteExists"));
    assert_eq!(fs::read(dir.join("latin.md")).unwrap(), [0xff, 0xfe, b'a']);
    fs::remove_dir_all(dir).unwrap();
}
