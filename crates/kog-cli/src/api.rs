use crate::server::RouteResponse;
use crate::update_status::{install_available_update, request_restart, update_state};
use kog_core::{file_diff, scan_repo, ReviewStore, ScopeRequest};
use serde::Deserialize;
use serde_json::json;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, MutexGuard, OnceLock, PoisonError};

type SnapshotCacheMap = HashMap<(PathBuf, ScopeRequest), Arc<[u8]>>;

fn snapshot_cache() -> MutexGuard<'static, SnapshotCacheMap> {
    static CACHE: OnceLock<Mutex<SnapshotCacheMap>> = OnceLock::new();
    CACHE
        .get_or_init(Mutex::default)
        .lock()
        .unwrap_or_else(PoisonError::into_inner)
}

#[derive(Debug, Deserialize)]
struct SetReviewStateBody {
    path: String,
    reviewed: bool,
}

#[derive(Debug, Deserialize)]
struct AddReviewNoteBody {
    path: String,
    line: Option<usize>,
    body: String,
}

pub fn handle_api(
    root: &Path,
    store: &ReviewStore,
    method: &str,
    raw_url: &str,
    body: &str,
) -> RouteResponse {
    let (path, query) = split_url(raw_url);
    let params = parse_query(query);

    match (method, path) {
        ("GET", "/api/snapshot") => handle_snapshot(root, &params),
        ("GET", "/api/diff") => handle_diff(root, &params),
        ("GET", "/api/update") => json_response(200, &update_state()),
        ("POST", "/api/update/install") => match install_available_update() {
            Ok(state) => json_response(202, &state),
            Err(state) => json_response(409, &state),
        },
        ("POST", "/api/update/restart") => match request_restart() {
            Ok(state) => json_response(202, &state),
            Err(state) => json_response(409, &state),
        },
        ("GET", "/api/review/state") => json_response(200, &store.list_states()),
        ("POST", "/api/review/state") => handle_set_review_state(store, body),
        ("GET", "/api/review/notes") => {
            let filter = params.get("path").map(String::as_str);
            json_response(200, &store.list_notes(filter))
        }
        ("POST", "/api/review/notes") => handle_add_review_note(store, body),
        ("DELETE", "/api/review/notes") => {
            let filter = params.get("path").map(String::as_str);
            let cleared = store.clear_notes(filter);
            json_response(200, &json!({ "cleared": cleared }))
        }
        ("DELETE", p) if p.starts_with("/api/review/notes/") => {
            let id = percent_decode(p.trim_start_matches("/api/review/notes/"));
            let deleted = store.delete_note(&id);
            json_response(
                if deleted { 200 } else { 404 },
                &json!({ "deleted": deleted }),
            )
        }
        _ => json_error(404, &format!("unknown api route: {method} {path}")),
    }
}

fn handle_snapshot(root: &Path, params: &HashMap<String, String>) -> RouteResponse {
    let scope = parse_scope(params.get("scope").map(String::as_str));
    let key = (root.to_path_buf(), scope);
    let rescan = params.get("refresh").is_some_and(|v| v == "1");
    if rescan {
        snapshot_cache().retain(|(cached_root, _), _| cached_root != root);
    } else if let Some(body) = snapshot_cache().get(&key).cloned() {
        return json_bytes_response(body.to_vec());
    }
    match scan_repo(root, scope) {
        Ok(snapshot) => {
            let response = json_response(200, &snapshot);
            snapshot_cache().insert(key, Arc::from(response.body.as_slice()));
            response
        }
        Err(err) => json_error(500, &err.to_string()),
    }
}

fn handle_diff(root: &Path, params: &HashMap<String, String>) -> RouteResponse {
    let Some(rel_path) = params.get("path").filter(|p| !p.is_empty()) else {
        return json_error(400, "missing required query parameter: path");
    };
    let scope = parse_scope(params.get("scope").map(String::as_str));
    match file_diff(root, scope, rel_path) {
        Ok(diff) => json_response(200, &json!({ "path": rel_path, "diff": diff })),
        Err(err) => json_error(400, &err.to_string()),
    }
}

fn handle_set_review_state(store: &ReviewStore, body: &str) -> RouteResponse {
    let parsed: Result<SetReviewStateBody, _> = serde_json::from_str(body);
    match parsed {
        Ok(req) if !req.path.trim().is_empty() => {
            let state = store.set_reviewed(req.path.trim(), req.reviewed);
            json_response(200, &state)
        }
        Ok(_) => json_error(400, "path must not be empty"),
        Err(err) => json_error(400, &format!("invalid JSON body: {err}")),
    }
}

fn handle_add_review_note(store: &ReviewStore, body: &str) -> RouteResponse {
    let parsed: Result<AddReviewNoteBody, _> = serde_json::from_str(body);
    match parsed {
        Ok(req) if !req.path.trim().is_empty() && !req.body.trim().is_empty() => {
            let note = store.add_note(req.path.trim(), req.line, &req.body);
            json_response(201, &note)
        }
        Ok(_) => json_error(400, "path and body must not be empty"),
        Err(err) => json_error(400, &format!("invalid JSON body: {err}")),
    }
}

pub(crate) fn parse_scope(raw: Option<&str>) -> ScopeRequest {
    match raw.map(str::to_ascii_lowercase).as_deref() {
        Some("working") => ScopeRequest::Working,
        Some("branch") => ScopeRequest::Branch,
        _ => ScopeRequest::Auto,
    }
}

fn split_url(raw_url: &str) -> (&str, &str) {
    raw_url.split_once('?').unwrap_or((raw_url, ""))
}

fn parse_query(query: &str) -> HashMap<String, String> {
    let mut map = HashMap::new();
    for pair in query.split('&').filter(|p| !p.is_empty()) {
        let (k, v) = pair.split_once('=').unwrap_or((pair, ""));
        map.insert(percent_decode(k), percent_decode(v));
    }
    map
}

fn percent_decode(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let Ok(hex) = std::str::from_utf8(&bytes[i + 1..i + 3]) {
                if let Ok(val) = u8::from_str_radix(hex, 16) {
                    out.push(val);
                    i += 3;
                    continue;
                }
            }
        }
        out.push(if bytes[i] == b'+' { b' ' } else { bytes[i] });
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn json_bytes_response(body: Vec<u8>) -> RouteResponse {
    RouteResponse {
        status: 200,
        content_type: "application/json; charset=utf-8",
        body,
    }
}

fn json_response<T: serde::Serialize>(status: u16, value: &T) -> RouteResponse {
    let body = serde_json::to_vec(value).unwrap_or_else(|_| b"{}".to_vec());
    RouteResponse {
        status,
        content_type: "application/json; charset=utf-8",
        body,
    }
}

fn json_error(status: u16, message: &str) -> RouteResponse {
    json_response(status, &json!({ "error": message }))
}
