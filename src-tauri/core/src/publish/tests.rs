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
    assert_eq!(prepare(&dir, &home, None).unwrap_err(), "E:errNoIdentity");
    assert!(!dir.join(".git").exists());
    prepare(&dir, &home, Some(&profile)).unwrap();
    assert!(inspect(&dir, &home).unwrap().has_commits);
    std::fs::create_dir(dir.join("sub")).unwrap();
    assert!(inspect(&dir.join("sub"), &home).unwrap_err().starts_with("E:errInsideRepo"));
    std::fs::remove_dir_all(home).unwrap();
}
