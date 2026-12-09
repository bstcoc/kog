use crate::model::KogError;
use ignore::{WalkBuilder, WalkState};
use rayon::prelude::*;
use std::fs::File;
use std::io::Read;
use std::path::Path;
use std::sync::{Mutex, PoisonError};

pub(crate) const BINARY_PROBE_BYTES: usize = 8192;

struct IgnoreMatcher {
    patterns: Vec<(String, String, String)>,
}

impl IgnoreMatcher {
    fn new(extra_ignores: &[String]) -> Self {
        let patterns = extra_ignores
            .iter()
            .filter_map(|raw| {
                let trimmed = raw.trim_matches('/').to_ascii_lowercase();
                if trimmed.is_empty() {
                    None
                } else {
                    let prefix = format!("{trimmed}/");
                    let infix = format!("/{trimmed}/");
                    Some((trimmed, prefix, infix))
                }
            })
            .collect();
        Self { patterns }
    }

    fn matches(&self, rel_path: &str) -> bool {
        if self.patterns.is_empty() {
            return false;
        }
        let lower = rel_path.to_ascii_lowercase();
        self.patterns.iter().any(|(exact, prefix, infix)| {
            lower == *exact || lower.starts_with(prefix.as_str()) || lower.contains(infix.as_str())
        })
    }
}

pub(crate) fn discover_candidate_paths(
    root: &Path,
    extra_ignores: &[String],
) -> Result<Vec<String>, KogError> {
    if !root.is_dir() {
        return Err(KogError::InvalidRoot(root.display().to_string()));
    }

    let matcher = IgnoreMatcher::new(extra_ignores);
    let mut builder = WalkBuilder::new(root);
    builder
        .hidden(false)
        .require_git(false)
        .git_ignore(true)
        .git_global(true)
        .git_exclude(true)
        .parents(true)
        .filter_entry(|entry| {
            let name = entry.file_name().to_string_lossy();
            !(entry.depth() > 0 && name == ".git")
        });

    let paths = Mutex::new(Vec::new());
    let matcher = &matcher;
    builder.build_parallel().run(|| {
        let mut sink = PathSink {
            local: Vec::new(),
            shared: &paths,
        };
        Box::new(move |entry| {
            if let Some(norm) = entry
                .ok()
                .and_then(|e| candidate_rel_path(&e, root, matcher))
            {
                sink.local.push(norm);
            }
            WalkState::Continue
        })
    });

    Ok(paths.into_inner().unwrap_or_else(PoisonError::into_inner))
}

struct PathSink<'a> {
    local: Vec<String>,
    shared: &'a Mutex<Vec<String>>,
}

impl Drop for PathSink<'_> {
    fn drop(&mut self) {
        self.shared
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
            .append(&mut self.local);
    }
}

fn candidate_rel_path(
    entry: &ignore::DirEntry,
    root: &Path,
    matcher: &IgnoreMatcher,
) -> Option<String> {
    if !entry.file_type()?.is_file() {
        return None;
    }
    let norm = normalize_rel_path(entry.path().strip_prefix(root).ok()?);
    if norm.is_empty() || matcher.matches(&norm) {
        return None;
    }
    Some(norm)
}

pub fn discover_files(root: &Path, extra_ignores: &[String]) -> Result<Vec<String>, KogError> {
    let candidates = discover_candidate_paths(root, extra_ignores)?;
    let mut paths: Vec<String> = candidates
        .into_par_iter()
        .filter(|rel| !is_likely_binary(&root.join(rel)))
        .collect();
    paths.sort();
    Ok(paths)
}

pub(crate) fn normalize_rel_path(rel: &Path) -> String {
    rel.components()
        .map(|c| c.as_os_str().to_string_lossy())
        .collect::<Vec<_>>()
        .join("/")
}

pub(crate) fn is_likely_binary(path: &Path) -> bool {
    let Ok(mut file) = File::open(path) else {
        return true;
    };
    let mut buf = [0u8; BINARY_PROBE_BYTES];
    let Ok(read) = file.read(&mut buf) else {
        return true;
    };
    buf[..read].contains(&0)
}
