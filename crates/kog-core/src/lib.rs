pub mod config;
pub mod discover;
pub mod git;
mod git_exec;
mod git_multi;
mod git_parse;
mod git_trust;
pub mod model;
pub mod notes;
pub mod scan;
pub mod score;
pub mod signals;

pub use config::{load_config, KogConfig};
pub use model::{
    DiffScope, DiffStatus, FileHealth, KogError, ReviewNote, ReviewState, RiskSignals, RiskTier,
    ScopeRequest, Snapshot,
};
pub use notes::ReviewStore;
pub use scan::{file_diff, scan_repo};
