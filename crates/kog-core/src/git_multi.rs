use crate::discover::normalize_rel_path;
use crate::git::{inspect_repo, is_git_repo, repo_unified_diff, validate_rel_path, GitContext};
use crate::git_trust::has_untrusted_config;
use crate::model::{DiffScope, KogError, ScopeRequest};
use ignore::WalkBuilder;
use rayon::prelude::*;
use std::collections::HashMap;
use std::path::Path;

const NESTED_REPO_MAX_DEPTH: usize = 4;
pub fn inspect_git(root: &Path, scope_req: ScopeRequest, churn_days: u32) -> GitContext {
    if is_git_repo(root) {
        return inspect_repo(root, scope_req, churn_days);
    }
    let discovered = discover_nested_repo_dirs(root);
    let mut merged = discovered
        .iter()
        .filter(|rel| !has_untrusted_config(&root.join(rel)))
        .cloned()
        .collect::<Vec<_>>()
        .into_par_iter()
        .filter_map(|rel| {
            let repo_root = root.join(&rel);
            if !is_git_repo(&repo_root) {
                return None;
            }
            let ctx = inspect_repo(&repo_root, scope_req, churn_days);
            Some((rel, ctx))
        })
        .collect::<Vec<_>>()
        .into_iter()
        .fold(
            GitContext {
                diff_scope: Some(DiffScope::None),
                ..GitContext::default()
            },
            merge_nested_context,
        );
    merged.nested_repos.extend(discovered);
    merged
}

pub fn unified_diff(
    root: &Path,
    scope_req: ScopeRequest,
    rel_path: &str,
) -> Result<String, KogError> {
    validate_rel_path(rel_path)?;
    if is_git_repo(root) {
        return repo_unified_diff(root, scope_req, rel_path);
    }
    match owning_nested_repo(root, rel_path) {
        Some((repo, inner)) => {
            validate_rel_path(inner)?;
            repo_unified_diff(&root.join(repo), scope_req, inner)
        }
        None => Ok(String::new()),
    }
}

fn owning_nested_repo<'a>(root: &Path, rel_path: &'a str) -> Option<(&'a str, &'a str)> {
    let repo_end = rel_path
        .match_indices('/')
        .take(NESTED_REPO_MAX_DEPTH)
        .map(|(idx, _)| idx)
        .find(|&idx| root.join(&rel_path[..idx]).join(".git").exists())?;
    let repo_root = root.join(&rel_path[..repo_end]);
    if has_untrusted_config(&repo_root) || !is_git_repo(&repo_root) {
        return None;
    }
    Some((&rel_path[..repo_end], &rel_path[repo_end + 1..]))
}

fn discover_nested_repo_dirs(root: &Path) -> Vec<String> {
    let mut builder = WalkBuilder::new(root);
    builder
        .hidden(false)
        .require_git(false)
        .max_depth(Some(NESTED_REPO_MAX_DEPTH))
        .filter_entry(|entry| {
            let is_dir = entry.file_type().is_some_and(|t| t.is_dir());
            let inside_repo = entry.depth() > 1
                && entry
                    .path()
                    .parent()
                    .is_some_and(|parent| parent.join(".git").exists());
            is_dir && entry.file_name() != ".git" && !inside_repo
        });
    let mut repos: Vec<String> = builder
        .build()
        .flatten()
        .filter(|entry| entry.depth() > 0 && entry.path().join(".git").exists())
        .filter_map(|entry| {
            let rel = entry.path().strip_prefix(root).ok()?;
            Some(normalize_rel_path(rel))
        })
        .collect();
    repos.sort();
    repos
}

fn merge_nested_context(mut merged: GitContext, (rel, ctx): (String, GitContext)) -> GitContext {
    merged.git_available |= ctx.git_available;
    merged.diff_scope = Some(stronger_scope(
        merged.diff_scope.unwrap_or(DiffScope::None),
        ctx.diff_scope.unwrap_or(DiffScope::None),
    ));
    merged.default_branch = merged.default_branch.or(ctx.default_branch);
    merged.churn.extend(prefix_keys(&rel, ctx.churn));
    merged.diff_files.extend(prefix_keys(&rel, ctx.diff_files));
    merged.nested_repos.insert(rel);
    merged
}

fn prefix_keys<'a, V: 'a>(
    rel: &'a str,
    map: HashMap<String, V>,
) -> impl Iterator<Item = (String, V)> + 'a {
    map.into_iter()
        .map(move |(key, value)| (format!("{rel}/{key}"), value))
}

fn stronger_scope(a: DiffScope, b: DiffScope) -> DiffScope {
    let rank = |scope: DiffScope| match scope {
        DiffScope::Working => 2,
        DiffScope::Branch => 1,
        DiffScope::None => 0,
    };
    if rank(b) > rank(a) {
        b
    } else {
        a
    }
}
