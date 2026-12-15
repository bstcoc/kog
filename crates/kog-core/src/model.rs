use serde::{Deserialize, Serialize};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum KogError {
    #[error("root path is not a readable directory: {0}")]
    InvalidRoot(String),
    #[error("invalid relative path: {0}")]
    InvalidPath(String),
    #[error("failed to read .kog.toml: {0}")]
    Config(String),
    #[error("filesystem error: {0}")]
    Io(#[from] std::io::Error),
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ScopeRequest {
    #[default]
    Auto,
    Working,
    Branch,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiffScope {
    Working,
    Branch,
    None,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiffStatus {
    Unchanged,
    Added,
    Modified,
    Deleted,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RiskTier {
    Low,
    Medium,
    High,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct RiskSignals {
    pub churn_90d: usize,
    pub loc: usize,
    pub max_indent_depth: usize,
    pub avg_indent_depth: f32,
    pub lines_added: usize,
    pub lines_deleted: usize,
    pub has_paired_test: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub paired_test_path: Option<String>,
    pub test_touched_in_diff: bool,
    pub sensitive_zones: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FileHealth {
    pub path: String,
    pub diff_status: DiffStatus,
    pub risk_score: u8,
    pub risk_tier: RiskTier,
    pub reasons: Vec<String>,
    pub signals: RiskSignals,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReviewState {
    pub path: String,
    pub reviewed: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReviewNote {
    pub id: String,
    pub path: String,
    pub line: Option<usize>,
    pub body: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Snapshot {
    pub root: String,
    pub diff_scope: DiffScope,
    pub default_branch: Option<String>,
    pub git_available: bool,
    pub files: Vec<FileHealth>,
}
