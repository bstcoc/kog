use crate::model::KogError;
use ignore::WalkBuilder;
use std::fs::File;
use std::io::Read;
use std::path::Path;

const BINARY_PROBE_BYTES: usize = 8192;

pub fn discover_files(root: &Path, extra_ignores: &[String]) -> Result<Vec<String>, KogError> {
    if !root.is_dir() {
        return Err(KogError::InvalidRoot(root.display().to_string()));
    }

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
        if norm.is_empty() || is_ignored(&norm, extra_ignores) {
            continue;
        }
        if is_likely_binary(abs) {
            continue;
        }
        paths.push(norm);
    }

    paths.sort();
    Ok(paths)
}

fn normalize_rel_path(rel: &Path) -> String {
    rel.components()
        .map(|c| c.as_os_str().to_string_lossy())
        .collect::<Vec<_>>()
        .join("/")
}

fn is_ignored(rel_path: &str, extra_ignores: &[String]) -> bool {
    let lower = rel_path.to_ascii_lowercase();
    extra_ignores.iter().any(|pattern| {
        let trimmed = pattern.trim_matches('/');
        !trimmed.is_empty()
            && (lower == trimmed
                || lower.starts_with(&format!("{trimmed}/"))
                || lower.contains(&format!("/{trimmed}/")))
    })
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
