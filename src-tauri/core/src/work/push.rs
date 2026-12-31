use std::path::Path;

use super::{git, succeeds, transport};
use crate::{local, repo_admin, Result};

#[derive(Debug, serde::Serialize, serde::Deserialize)]
pub struct PushPlan {
    pub branch: String,
    pub head: String,
    pub destination: String,
    pub protected: bool,
}

fn destination(dir: &Path, branch: &str, remote: &str) -> Result<(String, bool)> {
    if branch.is_empty() || git(dir, &["branch", "--show-current"])? != branch {
        return Err("E:errPushChanged".into());
    }
    let tracking = git(
        dir,
        &[
            "for-each-ref",
            "--format=%(upstream:remotename) %(upstream:remoteref)",
            &format!("refs/heads/{branch}"),
        ],
    )?;
    if let Some((name, target)) = tracking.split_once(' ') {
        if name == remote {
            let dest = target.strip_prefix("refs/heads/").ok_or("E:errPushChanged")?;
            return Ok((dest.into(), true));
        }
    }
    // Với remote push riêng, không thay đổi upstream đang dùng để pull.
    Ok((branch.into(), !tracking.is_empty()))
}

pub fn prepare_push(dir: &Path, repo: &str, login: &str, branch: &str) -> Result<PushPlan> {
    let remote = local::checked_push_target(dir, repo)?;
    transport::rewrite(dir, repo, &remote, true)?;
    let (destination, _) = destination(dir, branch, &remote)?;
    let head = if succeeds(dir, &["rev-parse", "--verify", "HEAD"])? {
        git(dir, &["rev-parse", "HEAD"])?
    } else {
        "(initial)".into()
    };
    let protected = repo_admin::read::push_protected(repo, login, &destination)?;
    Ok(PushPlan { branch: branch.into(), head, destination, protected })
}

fn refspec(dir: &Path, remote: &str, plan: &PushPlan) -> Result<(String, bool)> {
    let (dest, tracking) = destination(dir, &plan.branch, remote)?;
    let head = git(dir, &["rev-parse", "HEAD"])?;
    if head != plan.head || dest != plan.destination {
        return Err("E:errPushChanged".into());
    }
    Ok((format!("{head}:refs/heads/{dest}"), tracking))
}

pub(super) fn push(dir: &Path, repo: &str, token: &str, plan: Option<&PushPlan>) -> Result<()> {
    let remote = local::checked_push_target(dir, repo)?;
    let plan = plan.ok_or("E:errPushChanged")?;
    let rule = transport::rewrite(dir, repo, &remote, true)?;
    let (spec, tracking) = refspec(dir, &remote, plan)?;
    // Chỉ gửi đúng commit đã duyệt, bất kể push.default hoặc remote.*.push.
    let args = ["push", "--no-follow-tags", "--recurse-submodules=no", "--", &remote, &spec];
    transport::send(dir, &rule, &args, token)?;
    if !tracking {
        let upstream = format!("--set-upstream-to={remote}/{}", plan.destination);
        git(dir, &["branch", &upstream, "--", &plan.branch]).map_err(|_| "E:errPushTracking")?;
    }
    Ok(())
}

#[cfg(test)]
#[test]
fn limits_push_to_the_confirmed_commit_and_destination() {
    let dir = super::tests::repo("push-plan");
    let run = |args: &[&str]| git(&dir, args).unwrap();
    run(&["init", "-q", "--bare", "origin.git"]);
    run(&["remote", "add", "origin", "origin.git"]);
    run(&["commit", "-q", "--allow-empty", "-m", "base"]);
    run(&["branch", "private-work"]);
    run(&["push", "-qu", "origin", "main", "private-work"]);
    let base = run(&["rev-parse", "HEAD"]);
    run(&["commit", "-q", "--allow-empty", "-m", "local"]);
    run(&["branch", "-f", "private-work", "HEAD"]);
    run(&["config", "push.default", "matching"]);
    run(&["config", "remote.origin.push", "refs/heads/*:refs/heads/*"]);
    let head = run(&["rev-parse", "HEAD"]);
    let mut plan =
        PushPlan { branch: "main".into(), head: head.clone(), destination: "main".into(), protected: false };
    let (spec, tracking) = refspec(&dir, "origin", &plan).unwrap();
    assert!(tracking);
    run(&["push", "--no-follow-tags", "--recurse-submodules=no", "--", "origin", &spec]);
    assert_eq!(run(&["rev-parse", "origin/main"]), head);
    assert_eq!(run(&["rev-parse", "origin/private-work"]), base);
    run(&["config", "branch.main.merge", "refs/heads/other"]);
    assert!(refspec(&dir, "origin", &plan).is_err());
    plan.destination = "other".into();
    assert_eq!(refspec(&dir, "origin", &plan).unwrap().0, format!("{head}:refs/heads/other"));
    run(&["switch", "-q", "private-work"]);
    assert!(refspec(&dir, "origin", &plan).is_err());
    run(&["switch", "-q", "main"]);
    run(&["commit", "-q", "--allow-empty", "-m", "later"]);
    assert!(refspec(&dir, "origin", &plan).is_err());
    std::fs::remove_dir_all(dir).unwrap();
}
