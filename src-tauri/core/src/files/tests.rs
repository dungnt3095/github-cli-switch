use std::fs;
use std::path::PathBuf;

use super::*;

fn repo(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("switch-files-{}-{name}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(dir.join("repo/src")).unwrap();
    fs::write(dir.join("secret.txt"), "bí mật").unwrap();
    let repo = dir.join("repo");
    run("git", &["-C", repo.to_str().unwrap(), "init", "-q"], None).unwrap();
    repo
}

#[test]
fn lists_files_git_would_show() {
    let repo = repo("list");
    fs::write(repo.join(".gitignore"), "bỏ.log\n").unwrap();
    fs::write(repo.join("bỏ.log"), "x").unwrap();
    fs::write(repo.join("src/main.rs"), "fn main() {}\n").unwrap();
    assert_eq!(list(&repo).unwrap(), [".gitignore", "src/main.rs"]);
}

#[test]
fn reads_text_and_marks_binary_or_big() {
    let repo = repo("read");
    fs::write(repo.join("src/a.txt"), "  xin chào\n").unwrap();
    fs::write(repo.join("b.bin"), [1, 0, 2]).unwrap();
    fs::write(repo.join("c.txt"), "a".repeat(MAX_BYTES as usize + 1)).unwrap();
    assert_eq!(read(&repo, "src/a.txt").unwrap(), FileContent::Text { text: "  xin chào\n".into() });
    assert_eq!(read(&repo, "b.bin").unwrap(), FileContent::Binary);
    assert_eq!(read(&repo, "c.txt").unwrap(), FileContent::TooBig);
}

#[test]
fn never_leaves_the_repo() {
    let repo = repo("escape");
    for path in ["../secret.txt", "/etc/passwd", ".git/config", "src", ""] {
        assert!(read(&repo, path).is_err(), "{path}");
    }
    #[cfg(unix)]
    {
        std::os::unix::fs::symlink("../secret.txt", repo.join("link")).unwrap();
        assert!(read(&repo, "link").is_err());
    }
}
