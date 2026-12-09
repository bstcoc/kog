use crate::git::FileDiffStat;
use crate::model::{DiffStatus, KogError};
use std::collections::HashMap;
use std::fs;
use std::path::Path;
use std::process::Command;

pub(crate) fn collect_working_diff(
    root: &Path,
    prefix: &str,
    has_head: bool,
    status_output: Option<&str>,
) -> HashMap<String, FileDiffStat> {
    let mut map = HashMap::new();
    let numstat_args: Vec<&str> = if has_head {
        vec![
            "diff",
            "--no-ext-diff",
            "--no-textconv",
            "--numstat",
            "HEAD",
        ]
    } else {
        vec![
            "diff",
            "--no-ext-diff",
            "--no-textconv",
            "--numstat",
            "--cached",
        ]
    };
    if let Some(out) = git_stdout(root, &numstat_args) {
        parse_numstat(&out, prefix, &mut map);
    }

    let owned_status;
    let status_out = match status_output {
        Some(existing) => Some(existing),
        None => {
            owned_status = git_stdout(root, &["status", "--porcelain=v1", "-uall"]);
            owned_status.as_deref()
        }
    };

    if let Some(status_out) = status_out {
        for line in status_out.lines() {
            if line.len() < 4 {
                continue;
            }
            let code = &line[..2];
            let Some(raw_path) = parse_porcelain_path(line) else {
                continue;
            };
            let Some(rel) = strip_repo_prefix(raw_path, prefix) else {
                continue;
            };
            let status = match code {
                "??" => DiffStatus::Added,
                c if c.contains('D') => DiffStatus::Deleted,
                c if c.contains('A') => DiffStatus::Added,
                _ => DiffStatus::Modified,
            };
            let entry = map.entry(rel.clone()).or_insert(FileDiffStat {
                status,
                added: 0,
                deleted: 0,
            });
            entry.status = status;
            if code == "??" {
                let loc = fs::read_to_string(root.join(&rel))
                    .map(|c| c.lines().count())
                    .unwrap_or(0);
                entry.added = loc;
            }
        }
    }
    map
}

pub(crate) fn collect_branch_diff(
    root: &Path,
    prefix: &str,
    base: &str,
) -> HashMap<String, FileDiffStat> {
    let mut map = HashMap::new();
    let range = format!("{base}...HEAD");
    if let Some(out) = git_stdout(
        root,
        &[
            "diff",
            "--no-ext-diff",
            "--no-textconv",
            "--numstat",
            &range,
        ],
    ) {
        parse_numstat(&out, prefix, &mut map);
    }
    if let Some(out) = git_stdout(root, &["diff", "--no-ext-diff", "--name-status", &range]) {
        for line in out.lines() {
            let mut parts = line.split('\t');
            let Some(code) = parts.next() else { continue };
            let raw_path = if code.starts_with('R') || code.starts_with('C') {
                parts.nth(1)
            } else {
                parts.next()
            };
            let Some(rel) = raw_path.and_then(|p| strip_repo_prefix(p, prefix)) else {
                continue;
            };
            let status = match code.chars().next() {
                Some('A') => DiffStatus::Added,
                Some('D') => DiffStatus::Deleted,
                _ => DiffStatus::Modified,
            };
            let entry = map.entry(rel).or_insert(FileDiffStat {
                status,
                added: 0,
                deleted: 0,
            });
            entry.status = status;
        }
    }
    map
}

pub(crate) fn synthesize_added_diff(root: &Path, rel_path: &str) -> Result<String, KogError> {
    let full = root.join(rel_path);
    let meta = match fs::symlink_metadata(&full) {
        Ok(meta) => meta,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(String::new()),
        Err(err) => return Err(KogError::Io(err)),
    };
    if meta.file_type().is_symlink() {
        return Err(KogError::InvalidPath(rel_path.to_string()));
    }
    if !meta.is_file() {
        return Ok(String::new());
    }
    let canonical_root = root.canonicalize()?;
    let canonical = full.canonicalize()?;
    if !canonical.starts_with(&canonical_root) {
        return Err(KogError::InvalidPath(rel_path.to_string()));
    }
    let content = fs::read_to_string(&canonical)?;
    let lines: Vec<&str> = content.lines().collect();
    let mut out = format!(
        "--- /dev/null\n+++ b/{rel_path}\n@@ -0,0 +1,{} @@\n",
        lines.len()
    );
    for line in lines {
        out.push('+');
        out.push_str(line);
        out.push('\n');
    }
    Ok(out)
}

fn parse_numstat(out: &str, prefix: &str, map: &mut HashMap<String, FileDiffStat>) {
    for line in out.lines() {
        let mut parts = line.split('\t');
        let (Some(a), Some(d), Some(raw_path)) = (parts.next(), parts.next(), parts.next()) else {
            continue;
        };
        let path = resolve_rename_path(raw_path);
        let Some(rel) = strip_repo_prefix(&path, prefix) else {
            continue;
        };
        let added = a.parse::<usize>().unwrap_or(0);
        let deleted = d.parse::<usize>().unwrap_or(0);
        map.insert(
            rel,
            FileDiffStat {
                status: DiffStatus::Modified,
                added,
                deleted,
            },
        );
    }
}

fn resolve_rename_path(raw: &str) -> String {
    if let (Some(open), Some(arrow), Some(close)) = (raw.find('{'), raw.find(" => "), raw.find('}'))
    {
        if open < arrow && arrow < close {
            return format!(
                "{}{}{}",
                &raw[..open],
                &raw[arrow + 4..close],
                &raw[close + 1..]
            );
        }
    }
    raw.rsplit(" => ").next().unwrap_or(raw).to_string()
}

pub(crate) fn status_has_changes(out: &str, prefix: &str) -> bool {
    out.lines().any(|line| {
        parse_porcelain_path(line)
            .and_then(|p| strip_repo_prefix(p, prefix))
            .is_some()
    })
}

pub(crate) fn parse_porcelain_path(line: &str) -> Option<&str> {
    if line.len() < 4 {
        return None;
    }
    let rest = &line[3..];
    Some(rest.rsplit(" -> ").next().unwrap_or(rest))
}

pub(crate) fn strip_repo_prefix(path: &str, prefix: &str) -> Option<String> {
    let cleaned = path.trim().trim_matches('"');
    if prefix.is_empty() {
        Some(cleaned.to_string())
    } else {
        cleaned.strip_prefix(prefix).map(ToString::to_string)
    }
}

fn git_command(root: &Path) -> Command {
    let mut cmd = Command::new("git");
    cmd.arg("-C")
        .arg(root)
        .args([
            "-c",
            "core.fsmonitor=false",
            "-c",
            "core.hooksPath=/dev/null",
            "-c",
            "diff.external=",
            "-c",
            "core.pager=cat",
        ])
        .env("GIT_CONFIG_NOSYSTEM", "1")
        .env_remove("GIT_EXTERNAL_DIFF");
    cmd
}

pub(crate) fn git_ok(root: &Path, args: &[&str]) -> bool {
    git_command(root)
        .args(args)
        .output()
        .is_ok_and(|out| out.status.success())
}

pub(crate) fn git_stdout(root: &Path, args: &[&str]) -> Option<String> {
    let out = git_command(root)
        .args(["-c", "core.quotepath=false"])
        .args(args)
        .output()
        .ok()?;
    if !out.status.success() {
        return None;
    }
    Some(String::from_utf8_lossy(&out.stdout).into_owned())
}
