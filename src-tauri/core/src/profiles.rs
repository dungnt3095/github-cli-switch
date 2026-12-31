//! user.name / user.email đã lưu cho từng tài khoản (file JSON của app, không chứa token).
use std::io::ErrorKind;
use std::path::Path;

use crate::accounts::check_login;
use crate::{Profile, Profiles, Result};

pub fn clean(profile: &Profile) -> Result<Profile> {
    let name = profile.name.trim();
    let email = profile.email.trim();
    if name.is_empty() {
        return Err("E:errNoName".into());
    }
    let email_ok = email
        .split_once('@')
        .is_some_and(|(user, domain)| !user.is_empty() && !domain.is_empty() && !domain.contains('@'))
        && !email.contains(char::is_whitespace);
    if !email_ok {
        return Err("E:errBadEmail".into());
    }
    Ok(Profile { name: name.into(), email: email.into() })
}

pub fn read(path: &Path) -> Result<Profiles> {
    match std::fs::read_to_string(path) {
        Ok(text) => serde_json::from_str(&text).map_err(|e| format!("{}: {e}", path.display())),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(Profiles::new()),
        Err(e) => Err(format!("{}: {e}", path.display())),
    }
}

fn write(path: &Path, profiles: &Profiles) -> Result<()> {
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    }
    let text = serde_json::to_string_pretty(profiles).map_err(|e| e.to_string())?;
    std::fs::write(path, text).map_err(|e| e.to_string())
}

pub fn save(path: &Path, login: &str, profile: &Profile) -> Result<()> {
    let mut profiles = read(path)?;
    profiles.insert(check_login(login)?.to_string(), clean(profile)?);
    write(path, &profiles)
}

pub fn remove(path: &Path, login: &str) -> Result<()> {
    let mut profiles = read(path)?;
    if profiles.remove(login).is_some() {
        write(path, &profiles)?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn profile(name: &str, email: &str) -> Profile {
        Profile { name: name.into(), email: email.into() }
    }

    #[test]
    fn validates_profile() {
        assert_eq!(clean(&profile(" An ", " an@x.com ")), Ok(profile("An", "an@x.com")));
        for (name, email) in [("", "an@x.com"), ("An", "sai"), ("An", "a @x.com"), ("An", "@x.com")] {
            assert!(clean(&profile(name, email)).is_err(), "{name} {email}");
        }
    }

    #[test]
    fn saves_reads_and_removes() {
        let dir = std::env::temp_dir().join(format!("switch-core-profiles-{}", std::process::id()));
        let path = dir.join("profiles.json");
        assert!(read(&path).unwrap().is_empty());
        save(&path, "a", &profile("A", "a@x.com")).unwrap();
        save(&path, "b", &profile("B", "b@x.com")).unwrap();
        remove(&path, "a").unwrap();
        assert_eq!(read(&path).unwrap().keys().collect::<Vec<_>>(), ["b"]);
        std::fs::remove_dir_all(dir).unwrap();
    }
}
