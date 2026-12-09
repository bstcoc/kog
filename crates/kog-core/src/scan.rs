use crate::config::load_config;
use crate::discover::discover_files;
use crate::git::{inspect_git, unified_diff};
use crate::model::{
    DiffScope, DiffStatus, FileHealth, KogError, RiskSignals, ScopeRequest, Snapshot,
};
use crate::score::compute_score;
use crate::signals::{find_paired_test, match_sensitive_zones, measure_text_metrics};
use rayon::prelude::*;
use std::collections::HashSet;
use std::fs;
use std::path::Path;

pub fn scan_repo(root: &Path, scope_req: ScopeRequest) -> Result<Snapshot, KogError> {
    if !root.is_dir() {
        return Err(KogError::InvalidRoot(root.display().to_string()));
    }

    let config = load_config(root)?;
    let discovered = discover_files(root, &config.ignore_paths)?;
    let git_ctx = inspect_git(root, scope_req, config.churn_days);

    let mut all_paths: Vec<String> = discovered;
    let existing_set: HashSet<String> = all_paths.iter().cloned().collect();
    for (diff_path, stat) in &git_ctx.diff_files {
        if stat.status == DiffStatus::Deleted && !existing_set.contains(diff_path) {
            all_paths.push(diff_path.clone());
        }
    }
    all_paths.sort();

    let path_refs: HashSet<&str> = all_paths.iter().map(String::as_str).collect();
    let changed_paths: HashSet<&str> = git_ctx.diff_files.keys().map(String::as_str).collect();

    let mut files: Vec<FileHealth> = all_paths
        .par_iter()
        .map(|rel_path| {
            let diff_stat = git_ctx.diff_files.get(rel_path);
            let diff_status = diff_stat.map_or(DiffStatus::Unchanged, |s| s.status);
            let lines_added = diff_stat.map_or(0, |s| s.added);
            let lines_deleted = diff_stat.map_or(0, |s| s.deleted);

            let metrics = if diff_status == DiffStatus::Deleted {
                Default::default()
            } else {
                fs::read_to_string(root.join(rel_path))
                    .map(|content| measure_text_metrics(&content))
                    .unwrap_or_default()
            };

            let paired_test = find_paired_test(rel_path, &path_refs);
            let has_paired_test = paired_test.is_some();
            let test_touched_in_diff = paired_test
                .as_deref()
                .is_some_and(|test_path| changed_paths.contains(test_path));

            let sensitive_zones = match_sensitive_zones(rel_path, &config.sensitive_zones);
            let churn_90d = git_ctx.churn.get(rel_path).copied().unwrap_or(0);

            let signals = RiskSignals {
                churn_90d,
                loc: metrics.loc,
                max_indent_depth: metrics.max_indent_depth,
                avg_indent_depth: metrics.avg_indent_depth,
                lines_added,
                lines_deleted,
                has_paired_test,
                test_touched_in_diff,
                sensitive_zones,
            };

            let scored = compute_score(rel_path, diff_status, &signals);

            FileHealth {
                path: rel_path.clone(),
                diff_status,
                risk_score: scored.risk_score,
                risk_tier: scored.risk_tier,
                reasons: scored.reasons,
                signals,
            }
        })
        .collect();

    files.sort_by(|a, b| {
        b.risk_score
            .cmp(&a.risk_score)
            .then_with(|| {
                let a_changed = a.diff_status != DiffStatus::Unchanged;
                let b_changed = b.diff_status != DiffStatus::Unchanged;
                b_changed.cmp(&a_changed)
            })
            .then_with(|| b.signals.churn_90d.cmp(&a.signals.churn_90d))
            .then_with(|| a.path.cmp(&b.path))
    });

    Ok(Snapshot {
        root: root.display().to_string(),
        diff_scope: git_ctx.diff_scope.unwrap_or(DiffScope::None),
        default_branch: git_ctx.default_branch,
        files,
    })
}

pub fn file_diff(root: &Path, scope_req: ScopeRequest, rel_path: &str) -> Result<String, KogError> {
    if !root.is_dir() {
        return Err(KogError::InvalidRoot(root.display().to_string()));
    }
    unified_diff(root, scope_req, rel_path)
}
