//! Tài khoản GitHub cá nhân: hồ sơ, email, khoá SSH và GPG. Token thiếu quyền thì GitHub từ chối.
use pgp::composed::{Deserializable, SignedPublicKey};
use serde::Deserialize;
use serde_json::{json, Value};

use crate::repo_admin::api::call;
use crate::Result;

#[derive(Debug, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum Read {
    Profile,
    Emails,
    SshKeys,
    GpgKeys,
}

/// Chỉ những trường này của `PATCH user` được sửa.
#[derive(Debug, Deserialize, serde::Serialize)]
#[serde(deny_unknown_fields)]
pub struct ProfileFields {
    name: String,
    bio: String,
    company: String,
    location: String,
    blog: String,
    twitter_username: String,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum Write {
    Profile { fields: ProfileFields },
    AddSshKey { title: String, key: String },
    DeleteSshKey { id: u64 },
    AddGpgKey { key: String },
    DeleteGpgKey { id: u64 },
}

pub fn read(login: &str, what: Read) -> Result<Value> {
    let path = match what {
        Read::Profile => "user",
        Read::Emails => "user/emails?per_page=100",
        Read::SshKeys => "user/keys?per_page=100",
        Read::GpgKeys => "user/gpg_keys?per_page=100",
    };
    serde_json::from_str(&call(login, "GET", path, None)?).map_err(|e| e.to_string())
}

// Chỉ xuất lại một khoá công khai đã phân tích. Không gửi nguyên văn dữ liệu dán vào.
fn public_gpg(input: &str) -> Option<String> {
    let key = input.trim();
    if !key.starts_with("-----BEGIN PGP PUBLIC KEY BLOCK-----")
        || !key.ends_with("-----END PGP PUBLIC KEY BLOCK-----")
        || key.matches("-----BEGIN ").count() != 1
        || key.matches("-----END ").count() != 1
        || key.contains("PRIVATE KEY")
    {
        return None;
    }
    let (mut keys, _) = SignedPublicKey::from_string_many(key).ok()?;
    let public = keys.next()?.ok()?;
    if keys.next().is_some() {
        return None;
    }
    public.verify_bindings().ok()?;
    public.to_armored_string(Default::default()).ok()
}

fn request(change: Write) -> Result<(&'static str, String, Option<Value>)> {
    Ok(match change {
        Write::Profile { fields } => ("PATCH", "user".into(), Some(json!(fields))),
        Write::AddSshKey { title, key } => {
            ("POST", "user/keys".into(), Some(json!({ "title": title, "key": key })))
        }
        Write::DeleteSshKey { id } => ("DELETE", format!("user/keys/{id}"), None),
        Write::AddGpgKey { key } => {
            let key = public_gpg(&key).ok_or("E:errPublicGpg")?;
            ("POST", "user/gpg_keys".into(), Some(json!({ "armored_public_key": key })))
        }
        Write::DeleteGpgKey { id } => ("DELETE", format!("user/gpg_keys/{id}"), None),
    })
}

pub fn write(login: &str, change: Write) -> Result<()> {
    let (method, path, body) = request(change)?;
    call(login, method, &path, body.as_ref()).map(|_| ())
}

#[cfg(test)]
mod tests {
    use super::*;

    const PUBLIC: &str = "-----BEGIN PGP PUBLIC KEY BLOCK-----

mDMEazYuMBYJKwYBBAHaRw8BAQdAwczCx8r79FLfdyDlWd4zO6dCuGt6AeTkVeqF
NFRWmI+0G1Rlc3QgPHRlc3RAZXhhbXBsZS5pbnZhbGlkPoiQBBMWCgA4FiEEHhnD
sZO25NdQ+THkxtvjiD10wRIFAms2LjACGwMFCwkIBwIGFQoJCAsCBBYCAwECHgEC
F4AACgkQxtvjiD10wRKE+AD/WQV6ubaaMV2dkdVMMk8rFz98MDuXVuLaBNpdfHDi
xRYA/2FeLjgL9gPqFSOyqt1UK+jsNycXy7VhU0JKw61IN7kF
=gN06
-----END PGP PUBLIC KEY BLOCK-----";

    #[test]
    fn only_uploads_one_public_gpg_key() {
        let private = PUBLIC.replace("PUBLIC", "PRIVATE");
        for key in [
            private.clone(),
            format!("{PUBLIC}\n{private}"),
            format!("{PUBLIC}\n{PUBLIC}"),
            PUBLIC.replace("mDME", "!!!!"),
            "invalid".into(),
        ] {
            assert_eq!(request(Write::AddGpgKey { key }).unwrap_err(), "E:errPublicGpg");
        }
        let key = PUBLIC.replacen("\n\n", "\nComment: local only\n\n", 1).replace('\n', "\r\n");
        let (_, _, body) = request(Write::AddGpgKey { key }).unwrap();
        let body = body.unwrap();
        let exported = body["armored_public_key"].as_str().unwrap();
        assert!(!exported.contains("local only"));
        assert!(public_gpg(exported).is_some());
    }

    #[test]
    fn only_profile_fields_can_be_patched() {
        let fields = r#"{"name":"a","bio":"","company":"","location":"","blog":"","twitter_username":""}"#;
        let change = format!(r#"{{"kind":"profile","fields":{fields}}}"#);
        let (method, path, body) = request(serde_json::from_str(&change).unwrap()).unwrap();
        assert_eq!((method, path.as_str()), ("PATCH", "user"));
        assert_eq!(body.unwrap()["name"], "a");
        let extra = change.replace(r#""bio":"""#, r#""bio":"","hireable":"x""#);
        assert!(serde_json::from_str::<Write>(&extra).is_err());
    }
}
