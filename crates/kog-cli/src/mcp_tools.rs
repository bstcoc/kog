use crate::api::parse_scope;
use crate::bridge::{
    clear_notes_bridged, delete_note_bridged, file_review_bridged, list_notes_bridged,
    list_states_bridged,
};
use kog_core::{file_diff, scan_repo, DiffStatus, FileHealth, ReviewStore};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::path::Path;

pub fn tool_definitions() -> Value {
    json!([
        {
            "name": "kog_diff_radar",
            "description": "Review Radar: ranks files changed in the active Diff Scope (working tree or branch) by Risk Score with Risk Tier, exact reasons, and Review State. total_changed and changed_count count all changed files. Start at offset 0 and advance by returned_count (page size) while truncated indicates more files remain. Restart at offset 0 if snapshot_fingerprint changes between pages.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "scope": { "type": "string", "enum": ["auto", "working", "branch"] },
                    "offset": { "type": "integer", "minimum": 0, "default": 0 },
                    "limit": { "type": "integer", "minimum": 1, "maximum": 200 }
                }
            }
        },
        {
            "name": "kog_xray",
            "description": "Codebase X-Ray: returns top repository Hotspots ranked by Risk Score, filterable by directory prefix or dominant Risk Signal.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "dir": { "type": "string", "description": "Optional directory prefix filter (e.g. src/auth)" },
                    "signal": { "type": "string", "enum": ["churn", "size", "indent", "sensitive", "untested"] },
                    "limit": { "type": "integer", "minimum": 1, "maximum": 200 }
                }
            }
        },
        {
            "name": "kog_file_health",
            "description": "Returns the full Risk Signal breakdown, Risk Score, Risk Tier, Review State, Review Notes, and unified diff for a single file.",
            "inputSchema": {
                "type": "object",
                "required": ["path"],
                "properties": {
                    "path": { "type": "string", "description": "Repository-relative file path" },
                    "scope": { "type": "string", "enum": ["auto", "working", "branch"] }
                }
            }
        },
        {
            "name": "kog_review_notes",
            "description": "Reads human Review Notes left in Review Radar (bridged live from the local UI when running) and allows clearing or deleting notes once addressed.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "action": { "type": "string", "enum": ["list", "delete", "clear"], "default": "list" },
                    "path": { "type": "string", "description": "Optional file path filter for list/clear" },
                    "id": { "type": "string", "description": "Review Note ID required when action is delete" }
                }
            }
        }
    ])
}

pub fn call_tool(
    root: &Path,
    store: &ReviewStore,
    name: &str,
    args: &Value,
) -> Result<Value, String> {
    match name {
        "kog_diff_radar" => tool_diff_radar(root, store, args),
        "kog_xray" => tool_xray(root, args),
        "kog_file_health" => tool_file_health(root, store, args),
        "kog_review_notes" => tool_review_notes(root, store, args),
        _ => Err(format!("unknown tool: {name}")),
    }
}

fn page_limit(args: &Value, default: usize) -> Result<usize, String> {
    match args.get("limit") {
        None => Ok(default),
        Some(value) => value
            .as_u64()
            .filter(|n| (1..=200).contains(n))
            .map(|n| n as usize)
            .ok_or_else(|| "limit must be an integer from 1 to 200".to_string()),
    }
}

fn tool_diff_radar(root: &Path, store: &ReviewStore, args: &Value) -> Result<Value, String> {
    let scope = parse_scope(args.get("scope").and_then(Value::as_str));
    let limit = page_limit(args, 50)?;
    let offset = match args.get("offset") {
        None => 0,
        Some(value) => value
            .as_u64()
            .and_then(|n| usize::try_from(n).ok())
            .ok_or("offset must be a non-negative integer")?,
    };
    let snap = scan_repo(root, scope).map_err(|e| e.to_string())?;
    let (states, status) = list_states_bridged(root, store);
    let reviewed_map: HashMap<String, bool> =
        states.into_iter().map(|s| (s.path, s.reviewed)).collect();

    let mut files = snap.files;
    files.retain(|f| f.diff_status != DiffStatus::Unchanged);
    let total_changed = files.len();
    let ranking: Vec<_> = files
        .iter()
        .map(|file| (&file.path, &file.diff_status, file.risk_score))
        .collect();
    let fingerprint =
        crate::update::sha256_hex(&serde_json::to_vec(&ranking).map_err(|e| e.to_string())?);
    let changed: Vec<Value> = files
        .into_iter()
        .skip(offset)
        .take(limit)
        .map(|f| {
            let reviewed = reviewed_map.get(&f.path).copied().unwrap_or(false);
            json!({
                "path": f.path,
                "diff_status": f.diff_status,
                "risk_score": f.risk_score,
                "risk_tier": f.risk_tier,
                "reasons": f.reasons,
                "signals": f.signals,
                "reviewed": reviewed
            })
        })
        .collect();

    Ok(json!({
        "diff_scope": snap.diff_scope,
        "default_branch": snap.default_branch,
        "snapshot_fingerprint": fingerprint,
        "changed_count": total_changed,
        "total_changed": total_changed,
        "returned_count": changed.len(),
        "offset": offset,
        "truncated": offset.saturating_add(changed.len()) < total_changed,
        "review_source": status.source(),
        "bridge_status": status,
        "files": changed
    }))
}

fn tool_xray(root: &Path, args: &Value) -> Result<Value, String> {
    let dir_filter = args
        .get("dir")
        .and_then(Value::as_str)
        .map(|d| d.trim_matches('/').to_string())
        .filter(|d| !d.is_empty());
    let signal_filter = args.get("signal").and_then(Value::as_str);
    let limit = page_limit(args, 30)?;

    let snap = scan_repo(root, kog_core::ScopeRequest::Auto).map_err(|e| e.to_string())?;
    let mut files: Vec<FileHealth> = snap
        .files
        .into_iter()
        .filter(|f| match &dir_filter {
            Some(dir) => f.path == *dir || f.path.starts_with(&format!("{dir}/")),
            None => true,
        })
        .filter(|f| matches_signal_filter(f, signal_filter))
        .collect();

    if let Some(sig) = signal_filter {
        sort_by_signal(&mut files, sig);
    }
    let total_matched = files.len();
    files.truncate(limit);

    Ok(json!({
        "root": snap.root,
        "total_matched": total_matched,
        "hotspots": files
    }))
}

fn matches_signal_filter(file: &FileHealth, signal: Option<&str>) -> bool {
    match signal {
        Some("churn") => file.signals.churn_90d > 0,
        Some("sensitive") => !file.signals.sensitive_zones.is_empty(),
        Some("untested") => !file.signals.has_paired_test,
        _ => true,
    }
}

fn sort_by_signal(files: &mut [FileHealth], signal: &str) {
    match signal {
        "churn" => files.sort_by_key(|a| std::cmp::Reverse(a.signals.churn_90d)),
        "size" => files.sort_by_key(|a| std::cmp::Reverse(a.signals.loc)),
        "indent" => files.sort_by_key(|a| std::cmp::Reverse(a.signals.max_indent_depth)),
        _ => {}
    }
}

fn tool_file_health(root: &Path, store: &ReviewStore, args: &Value) -> Result<Value, String> {
    let Some(path) = args
        .get("path")
        .and_then(Value::as_str)
        .filter(|p| !p.is_empty())
    else {
        return Err("missing required argument: path".to_string());
    };
    let scope = parse_scope(args.get("scope").and_then(Value::as_str));
    let snap = scan_repo(root, scope).map_err(|e| e.to_string())?;
    let Some(file) = snap.files.into_iter().find(|f| f.path == path) else {
        return Err(format!("file not found in snapshot: {path}"));
    };

    let ((reviewed, notes), status) = file_review_bridged(root, store, path);
    let (diff, diff_error) = if file.diff_status == DiffStatus::Unchanged {
        (String::new(), None)
    } else {
        match file_diff(root, scope, path) {
            Ok(diff) => (diff, None),
            Err(error) => (String::new(), Some(error.to_string())),
        }
    };

    Ok(json!({
        "file": file,
        "reviewed": reviewed,
        "notes": notes,
        "review_source": status.source(),
        "bridge_status": status,
        "diff_error": diff_error,
        "diff": diff
    }))
}

fn tool_review_notes(root: &Path, store: &ReviewStore, args: &Value) -> Result<Value, String> {
    let action = args.get("action").and_then(Value::as_str).unwrap_or("list");
    let path = args.get("path").and_then(Value::as_str);

    let (mut response, status) = match action {
        "list" => {
            let (notes, status) = list_notes_bridged(root, store, path);
            (json!({ "count": notes.len(), "notes": notes }), status)
        }
        "delete" => {
            let Some(id) = args.get("id").and_then(Value::as_str) else {
                return Err("missing required argument: id".to_string());
            };
            let (deleted, status) = delete_note_bridged(root, store, id);
            (json!({ "deleted": deleted, "id": id }), status)
        }
        "clear" => {
            let (cleared, status) = clear_notes_bridged(root, store, path);
            (json!({ "cleared": cleared }), status)
        }
        other => return Err(format!("unsupported action: {other}")),
    };
    response["review_source"] = json!(status.source());
    response["bridge_status"] = json!(status);
    Ok(response)
}
