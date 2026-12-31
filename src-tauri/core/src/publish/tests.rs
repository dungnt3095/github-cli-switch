use super::*;

#[test]
fn spots_secret_files() {
    for path in [".env", "api/.env.production", "certs/server.PEM", "id_rsa"] {
        assert!(looks_secret(path), "{path}");
    }
    for path in [".env.example", "src/env.rs", "keys.ts", "README.md"] {
        assert!(!looks_secret(path), "{path}");
    }
}

#[test]
fn previews_without_touching_then_commits() {
    let home = std::env::temp_dir().join(format!("switch-core-publish-{}", std::process::id()));
    let dir = home.join("app");
    std::fs::create_dir_all(dir.join("node_modules")).unwrap();
    for (file, body) in
        [("a.txt", "a"), (".env", "K=1"), (".gitignore", "node_modules/\n"), ("node_modules/x", "x")]
    {
        std::fs::write(dir.join(file), body).unwrap();
    }
    let preview = inspect(&dir, &home).unwrap();
    assert_eq!((preview.files, preview.sensitive), (3, vec![".env".to_string()]));
    assert!(!dir.join(".git").exists());
    assert!(inspect(&home, &home).unwrap_err().starts_with("E:errUnsafeFolder"));

    let profile = Profile { name: "An".into(), email: "an@x.com".into() };
    let seen = [".env".to_string()];
    assert_eq!(prepare(&dir, &home, None, &seen).unwrap_err(), "E:errNoIdentity");
    // File nhạy cảm chưa được xem qua thì dừng lại, không commit.
    assert_eq!(prepare(&dir, &home, Some(&profile), &[]).unwrap_err(), "E:errNewSensitive|.env");
    assert!(!dir.join(".git").exists());
    prepare(&dir, &home, Some(&profile), &seen).unwrap();
    assert!(inspect(&dir, &home).unwrap().has_commits);
    std::fs::create_dir(dir.join("sub")).unwrap();
    assert!(inspect(&dir.join("sub"), &home).unwrap_err().starts_with("E:errInsideRepo"));
    std::fs::remove_dir_all(home).unwrap();
}

#[test]
fn finds_secrets_that_only_live_in_history() {
    let home = std::env::temp_dir().join(format!("switch-core-history-{}", std::process::id()));
    let dir = home.join("app");
    std::fs::create_dir_all(&dir).unwrap();
    let path = dir.to_str().unwrap();
    let git = |args: &[&str]| {
        let base = ["-C", path, "-c", "user.name=T", "-c", "user.email=t@x.test"];
        run("git", &[&base[..], args].concat(), None).unwrap();
    };
    git(&["init", "-q"]);
    std::fs::write(dir.join(".env"), "K=1").unwrap();
    git(&["add", "-A"]);
    git(&["commit", "-q", "-m", "secret"]);
    git(&["rm", "-q", ".env"]);
    assert_eq!(inspect(&dir, &home).unwrap().sensitive, [".env"]);
    git(&["config", "log.showRoot", "false"]);
    assert_eq!(inspect(&dir, &home).unwrap().sensitive, [".env"]);
    assert_eq!(prepare(&dir, &home, None, &[]).unwrap_err(), "E:errNewSensitive|.env");
    git(&["commit", "-q", "-m", "removed"]);
    assert_eq!(inspect(&dir, &home).unwrap().sensitive, [".env"]);
    assert_eq!(prepare(&dir, &home, None, &[]).unwrap_err(), "E:errNewSensitive|.env");
    std::fs::remove_dir_all(home).unwrap();
}
