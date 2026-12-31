use super::*;

#[test]
fn compares_versions_numerically() {
    assert!(is_newer("v0.10.0", "0.9.3"));
    assert!(is_newer("1.0.0", "0.99.99"));
    for (latest, current) in [("v0.8.0", "0.8.0"), ("v0.7.0", "0.8.0"), ("nightly", "0.8.0")] {
        assert!(!is_newer(latest, current), "{latest} {current}");
    }
}

#[test]
fn rejects_download_that_does_not_match_digest() {
    let file = std::env::temp_dir().join(format!("switch-digest-{}", std::process::id()));
    std::fs::write(&file, "abc").unwrap();
    let good = "sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
    assert!(install::verify(&file, Some(good)).is_ok());
    for bad in [Some("sha256:00"), Some("ba7816"), None] {
        assert_eq!(install::verify(&file, bad).unwrap_err(), "E:errBadDownload");
    }
    std::fs::remove_file(file).unwrap();
}
