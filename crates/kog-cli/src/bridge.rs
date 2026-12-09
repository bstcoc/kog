use kog_core::{ReviewNote, ReviewState, ReviewStore};
use std::collections::hash_map::DefaultHasher;
use std::fs;
use std::hash::{Hash, Hasher};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::path::{Path, PathBuf};
use std::time::Duration;

pub struct SessionRegistration {
    file_path: PathBuf,
}

impl SessionRegistration {
    pub fn register(root: &Path, port: u16) -> Option<Self> {
        let file_path = session_file_path(root);
        let parent = file_path.parent()?;
        fs::create_dir_all(parent).ok()?;
        fs::write(&file_path, port.to_string()).ok()?;
        Some(Self { file_path })
    }
}

impl Drop for SessionRegistration {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.file_path);
    }
}

pub fn list_notes_bridged(
    root: &Path,
    local: &ReviewStore,
    path_filter: Option<&str>,
) -> Vec<ReviewNote> {
    if let Some(port) = active_session_port(root) {
        let target = match path_filter {
            Some(path) => format!("/api/review/notes?path={}", percent_encode(path)),
            None => "/api/review/notes".to_string(),
        };
        if let Some(body) = http_request(port, "GET", &target) {
            if let Ok(notes) = serde_json::from_str::<Vec<ReviewNote>>(&body) {
                return notes;
            }
        }
    }
    local.list_notes(path_filter)
}

pub fn list_states_bridged(root: &Path, local: &ReviewStore) -> Vec<ReviewState> {
    if let Some(port) = active_session_port(root) {
        if let Some(body) = http_request(port, "GET", "/api/review/state") {
            if let Ok(states) = serde_json::from_str::<Vec<ReviewState>>(&body) {
                return states;
            }
        }
    }
    local.list_states()
}

pub fn delete_note_bridged(root: &Path, local: &ReviewStore, id: &str) -> bool {
    if let Some(port) = active_session_port(root) {
        let target = format!("/api/review/notes/{}", percent_encode(id));
        if let Some(body) = http_request(port, "DELETE", &target) {
            if let Ok(val) = serde_json::from_str::<serde_json::Value>(&body) {
                if let Some(deleted) = val.get("deleted").and_then(|v| v.as_bool()) {
                    return deleted;
                }
            }
        }
    }
    local.delete_note(id)
}

pub fn clear_notes_bridged(root: &Path, local: &ReviewStore, path_filter: Option<&str>) -> usize {
    if let Some(port) = active_session_port(root) {
        let target = match path_filter {
            Some(path) => format!("/api/review/notes?path={}", percent_encode(path)),
            None => "/api/review/notes".to_string(),
        };
        if let Some(body) = http_request(port, "DELETE", &target) {
            if let Ok(val) = serde_json::from_str::<serde_json::Value>(&body) {
                if let Some(cleared) = val.get("cleared").and_then(|v| v.as_u64()) {
                    return cleared as usize;
                }
            }
        }
    }
    local.clear_notes(path_filter)
}

fn active_session_port(root: &Path) -> Option<u16> {
    let raw = fs::read_to_string(session_file_path(root)).ok()?;
    raw.trim().parse::<u16>().ok()
}

fn session_file_path(root: &Path) -> PathBuf {
    let canonical = root.canonicalize().unwrap_or_else(|_| root.to_path_buf());
    let mut hasher = DefaultHasher::new();
    canonical.to_string_lossy().hash(&mut hasher);
    let key = format!("{:016x}.port", hasher.finish());
    std::env::temp_dir().join("kog-sessions").join(key)
}

fn http_request(port: u16, method: &str, target: &str) -> Option<String> {
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let mut stream = TcpStream::connect_timeout(&addr, Duration::from_millis(250)).ok()?;
    stream.set_read_timeout(Some(Duration::from_secs(2))).ok()?;
    stream
        .set_write_timeout(Some(Duration::from_secs(2)))
        .ok()?;

    let req = format!(
        "{method} {target} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n"
    );
    stream.write_all(req.as_bytes()).ok()?;

    let mut raw = String::new();
    stream.read_to_string(&mut raw).ok()?;
    let (head, body) = raw.split_once("\r\n\r\n")?;
    let status = head
        .lines()
        .next()?
        .split_whitespace()
        .nth(1)?
        .parse::<u16>()
        .ok()?;
    if (200..300).contains(&status) {
        Some(body.to_string())
    } else {
        None
    }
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
