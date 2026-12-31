use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

pub type Result<T> = std::result::Result<T, String>;
pub type Profiles = BTreeMap<String, Profile>;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Profile {
    pub name: String,
    pub email: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Account {
    pub login: String,
    pub active: bool,
    pub state: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Repo {
    #[serde(rename = "fullName")]
    pub full_name: String,
    pub description: Option<String>,
    pub private: bool,
    pub fork: bool,
    pub archived: bool,
    #[serde(default, rename = "canPush")]
    pub can_push: bool,
    pub url: String,
}

#[derive(Debug, Serialize)]
pub struct State {
    pub accounts: Vec<Account>,
    pub git: Profile,
    pub profiles: Profiles,
}
