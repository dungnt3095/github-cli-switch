use super::*;

#[test]
fn matches_github_urls_only() {
    for url in [
        "https://github.com/A/B.git",
        "git@github.com:a/b",
        "https://x@github.com/a/b/",
        "ssh://git@ssh.github.com:443/a/b.git",
    ] {
        assert!(remote::points_to(url, "a/b"), "{url}");
    }
    for url in [
        "https://github.com/a/bc",
        "https://github.com/xa/b",
        "https://gitlab.com/a/b.git",
        "git@gitlab.com:a/b",
        "https://github.com.evil.test/a/b",
        "/srv/github.com/a/b",
        "a/b",
    ] {
        assert!(!remote::points_to(url, "a/b"), "{url}");
    }
}

#[test]
fn only_accepts_the_matching_repo_root() {
    let home = std::env::temp_dir().join(format!("switch-core-home-{}", std::process::id()));
    let repo = home.join("web");
    std::fs::create_dir_all(repo.join("sub")).unwrap();
    run("git", &["init", "-q", repo.to_str().unwrap()], None).unwrap();
    git(&repo, &["remote", "add", "origin", "https://github.com/acme/web.git"]).unwrap();
    std::fs::write(repo.join("new.txt"), "x").unwrap();
    assert_eq!(inspect(&repo, "acme/web", &home).unwrap().changes, 1);
    assert!(inspect(&repo, "acme/api", &home).unwrap_err().starts_with("E:errWrongRepo"));
    check_clone(&repo, "acme/web").unwrap();
    for (dir, name) in [(&repo, "acme/api"), (&repo.join("sub"), "acme/web"), (&home, "acme/web")] {
        assert!(check_clone(dir, name).unwrap_err().starts_with("E:errNotClone"));
    }
    // Có remote khác khớp nhưng origin trỏ nơi khác thì không nhận.
    git(&repo, &["remote", "add", "upstream", "https://github.com/acme/api.git"]).unwrap();
    assert!(check_clone(&repo, "acme/api").is_err());
    git(&repo, &["remote", "remove", "upstream"]).unwrap();
    // Commit nằm ở HEAD rời nhánh cũng tính là chưa push.
    let author = ["-c", "user.name=T", "-c", "user.email=t@x.test"];
    let empty = |text| {
        git(&repo, &[&author[..], &["commit", "-q", "--allow-empty", "-m", text]].concat()).unwrap();
    };
    empty("first");
    git(&repo, &["checkout", "-q", "--detach"]).unwrap();
    empty("lost");
    assert_eq!(inspect(&repo, "acme/web", &home).unwrap().unpushed, 2);
    for bad in [&home, &repo.join("sub")] {
        assert!(inspect(bad, "acme/web", &home).unwrap_err().starts_with("E:errUnsafeDelete"));
    }
    std::fs::remove_dir_all(home).unwrap();
}
