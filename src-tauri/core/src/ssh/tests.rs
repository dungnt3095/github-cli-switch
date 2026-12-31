use super::*;

#[test]
fn creates_and_lists_keys_with_their_hosts() {
    let home = std::env::temp_dir().join(format!("switch-ssh-{}", std::process::id()));
    let _ = fs::remove_dir_all(&home);
    fs::create_dir_all(&home).unwrap();
    assert!(list(&home).unwrap().is_empty());
    create(&home, "id_work", "me@x.test", "").unwrap();
    let config = "Host github-work gh2\n  HostName github.com\n  IdentityFile ~/.ssh/id_work\n";
    fs::write(home.join(".ssh/config"), config).unwrap();
    let keys = list(&home).unwrap();
    assert_eq!((keys.len(), keys[0].name.as_str()), (1, "id_work"));
    assert!(keys[0].fingerprint.starts_with("SHA256:"));
    assert!(keys[0].public_key.ends_with("me@x.test"));
    assert_eq!(keys[0].hosts, ["github-work", "gh2"]);
    assert_eq!(create(&home, "id_work", "", "").unwrap_err(), "E:errKeyExists|id_work");
    for bad in ["../x", "-x", ".hidden", "a.pub", ""] {
        assert!(create(&home, bad, "", "").is_err(), "{bad}");
    }
    // File không có .pub đi kèm thì không xoá.
    assert!(remove(&home, "config").is_err());
    fs::remove_dir_all(home).unwrap();
}
