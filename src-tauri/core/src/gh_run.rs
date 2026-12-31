//! Các job và từng bước của một lượt chạy GitHub Actions.
use serde::{Deserialize, Serialize};

use crate::process::run;
use crate::{accounts, Result};

#[derive(Debug, Serialize, Deserialize)]
pub struct Step {
    pub name: String,
    pub status: String,
    #[serde(default)]
    pub conclusion: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Job {
    pub name: String,
    pub status: String,
    #[serde(default)]
    pub conclusion: String,
    #[serde(default)]
    pub steps: Vec<Step>,
}

#[derive(Deserialize)]
struct Run {
    jobs: Vec<Job>,
}

fn parse(json: &str) -> Result<Vec<Job>> {
    serde_json::from_str::<Run>(json).map(|r| r.jobs).map_err(|e| e.to_string())
}

pub fn jobs(repo: &str, id: u64, login: &str) -> Result<Vec<Job>> {
    let id = id.to_string();
    let args = ["run", "view", &id, "-R", repo, "--json", "jobs"];
    parse(&run("gh", &args, Some(&accounts::token_for(login)?))?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_jobs_and_steps() {
        let json = r#"{"jobs":[{"name":"build","status":"in_progress","conclusion":"",
            "steps":[{"name":"checkout","status":"completed","conclusion":"success","number":1}]}]}"#;
        let jobs = parse(json).unwrap();
        assert_eq!((jobs[0].name.as_str(), jobs[0].steps[0].conclusion.as_str()), ("build", "success"));
    }
}
