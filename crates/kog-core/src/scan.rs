use crate::config::load_config;
use crate::discover::{discover_candidate_paths, BINARY_PROBE_BYTES};
use crate::git_multi::{inspect_git, unified_diff};
use crate::model::{
    DiffScope, DiffStatus, FileHealth, KogError, RiskSignals, ScopeRequest, Snapshot,
};
use crate::score::compute_score;
use crate::signals::{
    measure_text_metrics, FileTextMetrics, SensitiveZoneMatcher, TestPairingIndex,
};
use rayon::prelude::*;
use std::collections::{HashMap, HashSet};
use std::fs::File;
use std::io::Read;
use std::path::Path;

const MAX_TEXT_BYTES: u64 = 4 * 1024 * 1024;

fn read_text_metrics_if_non_binary(path: &Path) -> Option<FileTextMetrics> {
    let mut file = File::open(path).ok()?;
    let mut probe = [0u8; BINARY_PROBE_BYTES];
    let read = file.read(&mut probe).ok()?;
    if read == 0 {
        return Some(FileTextMetrics::default());
    }
    if probe[..read].contains(&0) {
        return None;
    }
    let mut bytes = Vec::from(&probe[..read]);
    file.take(MAX_TEXT_BYTES - read as u64)
        .read_to_end(&mut bytes)
        .ok()?;
    let metrics = decode_text_prefix(&bytes)
        .map(measure_text_metrics)
        .unwrap_or_default();
    Some(metrics)
}

fn decode_text_prefix(bytes: &[u8]) -> Option<&str> {
    match std::str::from_utf8(bytes) {
        Ok(text) => Some(text),
        Err(err) if err.error_len().is_none() => {
            std::str::from_utf8(&bytes[..err.valid_up_to()]).ok()
        }
        Err(_) => None,
    }
}

pub fn scan_repo(root: &Path, scope_req: ScopeRequest) -> Result<Snapshot, KogError> {
    if !root.is_dir() {
        return Err(KogError::InvalidRoot(root.display().to_string()));
    }

    let config = load_config(root)?;
    let (discovered_res, git_ctx) = rayon::join(
        || discover_candidate_paths(root, &config.ignore_paths),
        || inspect_git(root, scope_req, config.churn_days),
    );
    let candidates = discovered_res?;

    let measured: Vec<(String, FileTextMetrics)> = candidates
        .into_par_iter()
        .filter_map(|rel_path| {
            let metrics = read_text_metrics_if_non_binary(&root.join(&rel_path))?;
            Some((rel_path, metrics))
        })
        .collect();

    let mut metrics_map: HashMap<String, FileTextMetrics> = HashMap::with_capacity(measured.len());
    let mut all_paths: Vec<String> = Vec::with_capacity(measured.len() + git_ctx.diff_files.len());
    for (path, metrics) in measured {
        all_paths.push(path.clone());
        metrics_map.insert(path, metrics);
    }

    for (diff_path, stat) in &git_ctx.diff_files {
        if stat.status == DiffStatus::Deleted && !metrics_map.contains_key(diff_path) {
            all_paths.push(diff_path.clone());
        }
    }
    all_paths.sort();

    let mut pairing_repos = git_ctx.nested_repos.clone();
    let mut checked_dirs: HashSet<&str> = HashSet::new();
    for path in &all_paths {
        for (end, _) in path.match_indices('/') {
            let dir = &path[..end];
            if checked_dirs.insert(dir) && root.join(dir).join(".git").exists() {
                pairing_repos.insert(dir.to_string());
            }
        }
    }
    let repo_for = |path: &str| {
        path.rmatch_indices('/')
            .find_map(|(end, _)| pairing_repos.get(&path[..end]))
            .map_or("", String::as_str)
    };
    let mut indexes: HashMap<&str, TestPairingIndex> = HashMap::new();
    for path in &all_paths {
        if git_ctx
            .diff_files
            .get(path)
            .is_some_and(|stat| stat.status == DiffStatus::Deleted)
        {
            continue;
        }
        indexes.entry(repo_for(path)).or_default().insert(path);
    }
    let sensitive_matcher = SensitiveZoneMatcher::new(&config.sensitive_zones);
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
                metrics_map.get(rel_path).copied().unwrap_or_default()
            };

            let paired_test = indexes
                .get(repo_for(rel_path))
                .and_then(|index| index.find(rel_path));
            let has_paired_test = paired_test.is_some();
            let test_touched_in_diff = paired_test
                .as_deref()
                .is_some_and(|test_path| changed_paths.contains(test_path));

            let sensitive_zones = sensitive_matcher.matches(rel_path);
            let churn_90d = git_ctx.churn.get(rel_path).copied().unwrap_or(0);

            let signals = RiskSignals {
                churn_90d,
                loc: metrics.loc,
                max_indent_depth: metrics.max_indent_depth,
                avg_indent_depth: metrics.avg_indent_depth,
                lines_added,
                lines_deleted,
                has_paired_test,
                paired_test_path: paired_test,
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
        git_available: git_ctx.git_available,
        files,
    })
}

pub fn file_diff(root: &Path, scope_req: ScopeRequest, rel_path: &str) -> Result<String, KogError> {
    if !root.is_dir() {
        return Err(KogError::InvalidRoot(root.display().to_string()));
    }
    unified_diff(root, scope_req, rel_path)
}
