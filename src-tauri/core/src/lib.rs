//! Phần gọi gh/git, không phụ thuộc giao diện nên test được mà không cần WebKitGTK.
//! Lỗi của app có dạng "E:khoá|chi tiết" để giao diện dịch ra ngôn ngữ đang chọn.
pub mod account_info;
pub mod accounts;
pub mod files;
pub mod gh_list;
pub mod gh_run;
pub mod git;
pub mod gitconfig;
pub mod history;
pub mod local;
pub mod notes;
pub mod process;
pub mod profiles;
pub mod pty;
pub mod publish;
pub mod repo_admin;
pub mod repos;
pub mod ssh;
pub mod types;
pub mod update;
pub mod user;
pub mod work;

pub use types::{Account, Profile, Profiles, Repo, Result, State};

pub fn state(profiles_path: &std::path::Path) -> Result<State> {
    Ok(State {
        accounts: accounts::list()?,
        git: git::global_identity()?,
        profiles: profiles::read(profiles_path)?,
    })
}
