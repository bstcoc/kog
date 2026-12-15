use crate::git_exec::{git_ok, git_stdout};
use crate::git_parse::{
    collect_branch_diff, collect_working_diff, status_has_changes, strip_repo_prefix,
    synthesize_added_diff,
};
use crate::model::{DiffScope, DiffStatus, KogError, ScopeRequest};
use std::collections::HashMap;
use std::path::{Component, Path};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FileDiffStat {
    pub status: DiffStatus,
    pub added: usize,
    pub deleted: usize,
}

#[derive(Debug, Clone, Default)]
pub struct GitContext {
    pub diff_scope: Option<DiffScope>,
    pub default_branch: Option<String>,
    pub churn: HashMap<String, usize>,
    pub diff_files: HashMap<String, FileDiffStat>,
    pub git_available: bool,
    pub nested_repos: std::collections::HashSet<String>,
}

pub(crate) fn inspect_repo(root: &Path, scope_req: ScopeRequest, churn_days: u32) -> GitContext {
    let (prefix, has_head) = rayon::join(
        || {
            git_stdout(root, &["rev-parse", "--show-prefix"])
                .unwrap_or_default()
                .trim()
                .to_string()
        },
        || git_ok(root, &["rev-parse", "--verify", "HEAD"]),
    );

    let (churn, (default_branch, scope, diff_files)) = rayon::join(
        || {
            if has_head {
                collect_churn(root, &prefix, churn_days)
            } else {
                HashMap::new()
            }
        },
        || {
            let (default_branch, status_out) = rayon::join(
                || detect_default_branch(root),
                || git_stdout(root, &["status", "--porcelain=v1", "-uall"]),
            );
            let working_dirty = status_out
                .as_deref()
                .is_some_and(|out| status_has_changes(out, &prefix));
            let branch_base = default_branch
                .as_deref()
                .and_then(|base| resolve_branch_base(root, base, has_head));
            let scope = resolve_scope(scope_req, working_dirty, branch_base.is_some());
            let diff_files = match scope {
                DiffScope::Working => {
                    collect_working_diff(root, &prefix, has_head, status_out.as_deref())
                }
                DiffScope::Branch => branch_base
                    .as_deref()
                    .map(|base| collect_branch_diff(root, &prefix, base))
                    .unwrap_or_default(),
                DiffScope::None => HashMap::new(),
            };
            (default_branch, scope, diff_files)
        },
    );

    GitContext {
        diff_scope: Some(scope),
        default_branch,
        churn,
        diff_files,
        git_available: true,
        nested_repos: Default::default(),
    }
}

pub(crate) fn repo_unified_diff(
    root: &Path,
    scope_req: ScopeRequest,
    rel_path: &str,
) -> Result<String, KogError> {
    let (scope, has_head, branch_base) = resolve_diff_target(root, scope_req);

    match scope {
        DiffScope::None => Ok(String::new()),
        DiffScope::Working => {
            let untracked = git_stdout(
                root,
                &[
                    "--literal-pathspecs",
                    "ls-files",
                    "--others",
                    "--exclude-standard",
                    "--",
                    rel_path,
                ],
            )
            .unwrap_or_default();
            if !untracked.trim().is_empty() {
                return synthesize_added_diff(root, rel_path);
            }
            let args: Vec<&str> = if has_head {
                vec![
                    "--literal-pathspecs",
                    "diff",
                    "--no-color",
                    "HEAD",
                    "--",
                    rel_path,
                ]
            } else {
                vec![
                    "--literal-pathspecs",
                    "diff",
                    "--no-color",
                    "--cached",
                    "--",
                    rel_path,
                ]
            };
            Ok(git_stdout(root, &args).unwrap_or_default())
        }
        DiffScope::Branch => {
            let Some(base) = branch_base else {
                return Ok(String::new());
            };
            let range = format!("{base}...HEAD");
            Ok(git_stdout(
                root,
                &[
                    "--literal-pathspecs",
                    "diff",
                    "--no-color",
                    &range,
                    "--",
                    rel_path,
                ],
            )
            .unwrap_or_default())
        }
    }
}

fn resolve_diff_target(root: &Path, scope_req: ScopeRequest) -> (DiffScope, bool, Option<String>) {
    let has_head = git_ok(root, &["rev-parse", "--verify", "HEAD"]);
    match scope_req {
        ScopeRequest::Working => (DiffScope::Working, has_head, None),
        ScopeRequest::Branch => {
            let branch_base = detect_default_branch(root)
                .as_deref()
                .and_then(|base| resolve_branch_base(root, base, has_head));
            let scope = if branch_base.is_some() {
                DiffScope::Branch
            } else {
                DiffScope::None
            };
            (scope, has_head, branch_base)
        }
        ScopeRequest::Auto => {
            let (prefix, status_out) = rayon::join(
                || {
                    git_stdout(root, &["rev-parse", "--show-prefix"])
                        .unwrap_or_default()
                        .trim()
                        .to_string()
                },
                || git_stdout(root, &["status", "--porcelain=v1", "-uall"]),
            );
            let working_dirty = status_out
                .as_deref()
                .is_some_and(|out| status_has_changes(out, &prefix));
            if working_dirty {
                return (DiffScope::Working, has_head, None);
            }
            let branch_base = detect_default_branch(root)
                .as_deref()
                .and_then(|base| resolve_branch_base(root, base, has_head));
            let scope = if branch_base.is_some() {
                DiffScope::Branch
            } else {
                DiffScope::None
            };
            (scope, has_head, branch_base)
        }
    }
}

fn resolve_scope(scope_req: ScopeRequest, working_dirty: bool, has_branch_diff: bool) -> DiffScope {
    match scope_req {
        ScopeRequest::Working => DiffScope::Working,
        ScopeRequest::Branch => {
            if has_branch_diff {
                DiffScope::Branch
            } else {
                DiffScope::None
            }
        }
        ScopeRequest::Auto => {
            if working_dirty {
                DiffScope::Working
            } else if has_branch_diff {
                DiffScope::Branch
            } else {
                DiffScope::None
            }
        }
    }
}

pub(crate) fn validate_rel_path(rel_path: &str) -> Result<(), KogError> {
    if rel_path.ends_with(['/', '\\']) {
        return Err(KogError::InvalidPath(rel_path.to_string()));
    }
    let mut has_component = false;
    for component in Path::new(rel_path).components() {
        if !matches!(component, Component::Normal(_)) {
            return Err(KogError::InvalidPath(rel_path.to_string()));
        }
        has_component = true;
    }
    if !has_component {
        return Err(KogError::InvalidPath(rel_path.to_string()));
    }
    Ok(())
}

pub(crate) fn is_git_repo(root: &Path) -> bool {
    git_stdout(root, &["rev-parse", "--is-inside-work-tree"])
        .is_some_and(|out| out.trim() == "true")
}

fn detect_default_branch(root: &Path) -> Option<String> {
    if let Some(sym) = git_stdout(
        root,
        &["symbolic-ref", "--quiet", "refs/remotes/origin/HEAD"],
    ) {
        let trimmed = sym.trim();
        if let Some(name) = trimmed.strip_prefix("refs/remotes/origin/") {
            if !name.is_empty() {
                return Some(name.to_string());
            }
        }
    }
    for candidate in ["main", "master"] {
        if git_ok(
            root,
            &["rev-parse", "--verify", &format!("refs/heads/{candidate}")],
        ) {
            return Some(candidate.to_string());
        }
    }
    None
}

fn resolve_branch_base(root: &Path, default_branch: &str, has_head: bool) -> Option<String> {
    if !has_head {
        return None;
    }
    let current = git_stdout(root, &["rev-parse", "--abbrev-ref", "HEAD"])?;
    if current.trim() == default_branch {
        return None;
    }
    if git_ok(root, &["merge-base", default_branch, "HEAD"]) {
        return Some(default_branch.to_string());
    }
    let remote_ref = format!("origin/{default_branch}");
    if git_ok(root, &["merge-base", &remote_ref, "HEAD"]) {
        return Some(remote_ref);
    }
    None
}

fn collect_churn(root: &Path, prefix: &str, churn_days: u32) -> HashMap<String, usize> {
    let since = format!("--since={churn_days} days ago");
    let Some(out) = git_stdout(root, &["log", &since, "--format=", "--name-only"]) else {
        return HashMap::new();
    };
    let mut counts = HashMap::new();
    for line in out.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        if let Some(rel) = strip_repo_prefix(trimmed, prefix) {
            *counts.entry(rel).or_insert(0) += 1;
        }
    }
    counts
}
