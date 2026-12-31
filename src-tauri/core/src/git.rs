//! user.name / user.email trong git.
use std::path::Path;

use crate::process::{exec, run};
use crate::{profiles, Profile, Result};

fn global_get(key: &str) -> Result<String> {
    let out = exec("git", &["config", "--global", "--get", key], None)?;
    match out.code {
        Some(0) => Ok(out.stdout),
        Some(1) => Ok(String::new()), // khoá chưa được đặt
        _ => Err(out.stderr),
    }
}

pub fn global_identity() -> Result<Profile> {
    Ok(Profile { name: global_get("user.name")?, email: global_get("user.email")? })
}

pub fn set_global_identity(profile: &Profile) -> Result<()> {
    for (key, value) in [("user.name", &profile.name), ("user.email", &profile.email)] {
        run("git", &["config", "--global", key, value], None)?;
    }
    Ok(())
}

/// user.name / user.email riêng cho một repo vừa clone.
pub fn set_repo_identity(dir: &Path, profile: &Profile) -> Result<()> {
    let profile = profiles::clean(profile)?;
    let dir = dir.to_str().ok_or("E:errBadPath")?;
    for (key, value) in [("user.name", &profile.name), ("user.email", &profile.email)] {
        run("git", &["-C", dir, "config", "--local", key, value], None)?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sets_identity_in_cloned_repo() {
        let dir = std::env::temp_dir().join(format!("switch-core-id-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.to_str().unwrap();
        run("git", &["init", "-q", path], None).unwrap();
        let profile = Profile { name: "An".into(), email: "an@x.com".into() };
        set_repo_identity(&dir, &profile).unwrap();
        let email = run("git", &["-C", path, "config", "--local", "user.email"], None).unwrap();
        assert_eq!(email, "an@x.com");
        std::fs::remove_dir_all(dir).unwrap();
    }
}
