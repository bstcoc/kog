use kog_core::{ReviewNote, ReviewState, ReviewStore};
use serde::{Deserialize, Serialize};
use std::collections::hash_map::DefaultHasher;
use std::fs;
use std::hash::{Hash, Hasher};
use std::path::{Path, PathBuf};
use std::time::Duration;

#[derive(Debug, Serialize, Deserialize)]
struct SessionRecord {
    pid: u32,
    port: u16,
}

pub struct SessionRegistration {
    file_path: PathBuf,
    pid: u32,
}

impl SessionRegistration {
    pub fn register(root: &Path, port: u16) -> Option<Self> {
        let file_path = session_file_path(root);
        let parent = file_path.parent()?;
        ensure_sessions_dir(parent).ok()?;
        let pid = std::process::id();
        let payload = serde_json::to_string(&SessionRecord { pid, port }).ok()?;
        fs::write(&file_path, payload).ok()?;
        Some(Self { file_path, pid })
    }
}

impl Drop for SessionRegistration {
    fn drop(&mut self) {
        if let Ok(raw) = fs::read_to_string(&self.file_path) {
            if let Ok(record) = serde_json::from_str::<SessionRecord>(&raw) {
                if record.pid == self.pid {
                    let _ = fs::remove_file(&self.file_path);
                }
            }
        }
    }
}

#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum BridgeStatus {
    Connected,
    NoActiveSession,
    Unreachable,
    InvalidResponse,
}

impl BridgeStatus {
    pub fn source(self) -> &'static str {
        match self {
            Self::Connected => "ui_bridge",
            _ => "local_store",
        }
    }
}

impl From<std::io::Error> for BridgeStatus {
    fn from(error: std::io::Error) -> Self {
        match error.kind() {
            std::io::ErrorKind::InvalidData => Self::InvalidResponse,
            _ => Self::Unreachable,
        }
    }
}

fn bridged<T>(
    root: &Path,
    remote: impl FnOnce(u16) -> Result<T, BridgeStatus>,
    fallback: impl FnOnce() -> T,
) -> (T, BridgeStatus) {
    match active_session_port(root).and_then(remote) {
        Ok(value) => (value, BridgeStatus::Connected),
        Err(status) => (fallback(), status),
    }
}

fn notes_target(path: Option<&str>) -> String {
    match path {
        Some(path) => format!("/api/review/notes?path={}", percent_encode(path)),
        None => "/api/review/notes".to_string(),
    }
}

pub fn list_notes_bridged(
    root: &Path,
    local: &ReviewStore,
    path: Option<&str>,
) -> (Vec<ReviewNote>, BridgeStatus) {
    bridged(
        root,
        |port| http_request(port, "GET", &notes_target(path)),
        || local.list_notes(path),
    )
}

fn states(port: u16) -> Result<Vec<ReviewState>, BridgeStatus> {
    http_request(port, "GET", "/api/review/state")
}

pub fn list_states_bridged(root: &Path, local: &ReviewStore) -> (Vec<ReviewState>, BridgeStatus) {
    bridged(root, states, || local.list_states())
}

pub fn file_review_bridged(
    root: &Path,
    local: &ReviewStore,
    path: &str,
) -> ((bool, Vec<ReviewNote>), BridgeStatus) {
    bridged(
        root,
        |port| {
            let reviewed = states(port)?.iter().any(|s| s.path == path && s.reviewed);
            let notes = http_request(port, "GET", &notes_target(Some(path)))?;
            Ok((reviewed, notes))
        },
        || (local.is_reviewed(path), local.list_notes(Some(path))),
    )
}

pub fn delete_note_bridged(root: &Path, local: &ReviewStore, id: &str) -> (bool, BridgeStatus) {
    #[derive(Deserialize)]
    struct Delete {
        deleted: bool,
    }
    bridged(
        root,
        |port| {
            let target = format!("/api/review/notes/{}", percent_encode(id));
            Ok(http_request::<Delete>(port, "DELETE", &target)?.deleted)
        },
        || local.delete_note(id),
    )
}

pub fn clear_notes_bridged(
    root: &Path,
    local: &ReviewStore,
    path: Option<&str>,
) -> (usize, BridgeStatus) {
    #[derive(Deserialize)]
    struct Clear {
        cleared: usize,
    }
    bridged(
        root,
        |port| Ok(http_request::<Clear>(port, "DELETE", &notes_target(path))?.cleared),
        || local.clear_notes(path),
    )
}

fn active_session_port(root: &Path) -> Result<u16, BridgeStatus> {
    let raw = fs::read_to_string(session_file_path(root)).map_err(|error| match error.kind() {
        std::io::ErrorKind::NotFound => BridgeStatus::NoActiveSession,
        _ => error.into(),
    })?;
    parse_session_port(&raw).ok_or(BridgeStatus::InvalidResponse)
}

fn parse_session_port(raw: &str) -> Option<u16> {
    let trimmed = raw.trim();
    if let Ok(record) = serde_json::from_str::<SessionRecord>(trimmed) {
        return Some(record.port);
    }
    trimmed.parse::<u16>().ok()
}

fn session_file_path(root: &Path) -> PathBuf {
    let canonical = root.canonicalize().unwrap_or_else(|_| root.to_path_buf());
    let mut hasher = DefaultHasher::new();
    canonical.to_string_lossy().hash(&mut hasher);
    let key = format!("{:016x}.port", hasher.finish());
    sessions_dir().join(key)
}

fn sessions_dir() -> PathBuf {
    let user = std::env::var("USER")
        .or_else(|_| std::env::var("USERNAME"))
        .unwrap_or_else(|_| "user".to_string());
    let safe_user: String = user
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '-' || c == '_' {
                c
            } else {
                '_'
            }
        })
        .collect();
    std::env::temp_dir().join(format!("kog-sessions-{safe_user}"))
}

fn ensure_sessions_dir(dir: &Path) -> std::io::Result<()> {
    #[cfg(unix)]
    {
        use std::os::unix::fs::{DirBuilderExt, PermissionsExt};
        let mut builder = fs::DirBuilder::new();
        builder.recursive(true).mode(0o700);
        builder.create(dir)?;
        fs::set_permissions(dir, fs::Permissions::from_mode(0o700))?;
        Ok(())
    }
    #[cfg(not(unix))]
    {
        fs::create_dir_all(dir)
    }
}

fn bridge_agent() -> ureq::Agent {
    ureq::Agent::config_builder()
        .proxy(None)
        .timeout_connect(Some(Duration::from_millis(250)))
        .timeout_global(Some(Duration::from_secs(2)))
        .http_status_as_error(false)
        .max_redirects(0)
        .build()
        .into()
}

fn map_ureq_error(err: ureq::Error) -> BridgeStatus {
    match err {
        ureq::Error::Timeout(_)
        | ureq::Error::HostNotFound
        | ureq::Error::ConnectionFailed
        | ureq::Error::Io(_) => BridgeStatus::Unreachable,
        _ => BridgeStatus::InvalidResponse,
    }
}

fn http_request<T: serde::de::DeserializeOwned>(
    port: u16,
    method: &str,
    target: &str,
) -> Result<T, BridgeStatus> {
    if port == 0 || !target.starts_with('/') {
        return Err(BridgeStatus::Unreachable);
    }
    let url = format!("http://127.0.0.1:{port}{target}");
    let agent = bridge_agent();
    let response = match method {
        "GET" => agent.get(&url).call(),
        "DELETE" => agent.delete(&url).call(),
        _ => return Err(BridgeStatus::InvalidResponse),
    }
    .map_err(map_ureq_error)?;

    let status = response.status().as_u16();
    let missing_note =
        method == "DELETE" && target.starts_with("/api/review/notes/") && status == 404;
    if !(200..300).contains(&status) && !missing_note {
        return Err(BridgeStatus::InvalidResponse);
    }
    let mut reader = response.into_body().into_reader();
    let parsed = serde_json::from_reader(&mut reader).map_err(|_| BridgeStatus::InvalidResponse)?;
    let mut trailing = Vec::new();
    std::io::Read::read_to_end(&mut reader, &mut trailing)
        .map_err(|_| BridgeStatus::InvalidResponse)?;
    if trailing.iter().any(|b| !b.is_ascii_whitespace()) {
        return Err(BridgeStatus::InvalidResponse);
    }
    Ok(parsed)
}

fn percent_encode(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for byte in input.bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(byte as char);
            }
            _ => out.push_str(&format!("%{byte:02X}")),
        }
    }
    out
}
