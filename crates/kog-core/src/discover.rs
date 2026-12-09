use crate::model::KogError;
use ignore::WalkBuilder;
use rayon::prelude::*;
use std::fs::File;
use std::io::Read;
use std::path::Path;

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

    let mut paths = Vec::new();
    for entry in builder.build().flatten() {
        let Some(file_type) = entry.file_type() else {
            continue;
        };
        if !file_type.is_file() {
            continue;
        }

        let abs = entry.path();
        let Ok(rel) = abs.strip_prefix(root) else {
            continue;
        };
        let norm = normalize_rel_path(rel);
        if norm.is_empty() || matcher.matches(&norm) {
            continue;
        }
        paths.push(norm);
    }

    Ok(paths)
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

fn normalize_rel_path(rel: &Path) -> String {
    rel.components()
        .map(|c| c.as_os_str().to_string_lossy())
        .collect::<Vec<_>>()
        .join("/")
}

pub(crate) fn is_likely_binary_bytes(bytes: &[u8]) -> bool {
    let probe_len = bytes.len().min(BINARY_PROBE_BYTES);
    bytes[..probe_len].contains(&0)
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
