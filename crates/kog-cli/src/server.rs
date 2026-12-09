use crate::api::handle_api;
use crate::bridge::SessionRegistration;
use anyhow::{bail, Result};
use kog_core::ReviewStore;
use rust_embed::RustEmbed;
use std::io::Read;
use std::path::Path;
use std::sync::Arc;

const MAX_BODY_BYTES: u64 = 1024 * 1024;

#[derive(RustEmbed)]
#[folder = "../../apps/app/dist"]
#[exclude = ".gitkeep"]
struct Asset;

#[derive(Debug)]
pub struct RouteResponse {
    pub status: u16,
    pub content_type: &'static str,
    pub body: Vec<u8>,
}

pub fn serve(root: &Path, requested_port: u16, open_browser: bool) -> Result<()> {
    let bind_addr = format!("127.0.0.1:{requested_port}");
    let server = tiny_http::Server::http(&bind_addr)
        .map_err(|e| anyhow::anyhow!("failed to start local server on {bind_addr}: {e}"))?;
    let port = match server.server_addr().to_ip() {
        Some(addr) => addr.port(),
        None => bail!("local server did not bind to an IP address"),
    };
    let registration = SessionRegistration::register(root, port);
    let store = Arc::new(ReviewStore::new());
    let url = format!("http://127.0.0.1:{port}");
    let mut restart_requested = false;

    println!("kog v2 serving {}", root.display());
    println!("{url}");

    if open_browser {
        if let Err(e) = open::that(&url) {
            eprintln!("warning: could not open browser automatically: {e}");
        }
    }

    for mut request in server.incoming_requests() {
        let method = request.method().as_str().to_string();
        let raw_url = request.url().to_string();
        let host = find_header(request.headers(), "Host").map(str::to_string);
        let origin = find_header(request.headers(), "Origin").map(str::to_string);

        let headers = RequestHeaders {
            host: host.as_deref(),
            origin: origin.as_deref(),
        };
        let decision = match validate_headers(&method, &raw_url, headers, port) {
            Err(resp) => resp,
            Ok(()) => match read_bounded_body(request.as_reader()) {
                Err(resp) => resp,
                Ok(body) => route(root, &store, &method, &raw_url, &body),
            },
        };
        let is_restart = method == "POST"
            && raw_url.split('?').next() == Some("/api/update/restart")
            && decision.status == 202;
        let header = tiny_http::Header::from_bytes(&b"Content-Type"[..], decision.content_type)
            .expect("content-type values are valid ASCII");
        let mut response = tiny_http::Response::from_data(decision.body)
            .with_status_code(decision.status)
            .with_header(header);
        if is_restart {
            let close = tiny_http::Header::from_bytes(&b"Connection"[..], "close")
                .expect("connection values are valid ASCII");
            response = response.with_header(close);
        }
        if raw_url.starts_with("/assets/") && decision.status == 200 {
            let cache = tiny_http::Header::from_bytes(
                &b"Cache-Control"[..],
                "public, max-age=31536000, immutable",
            )
            .expect("cache-control values are valid ASCII");
            response = response.with_header(cache);
        }
        if let Err(e) = request.respond(response) {
            eprintln!("warning: failed to respond: {e}");
        }
        if is_restart {
            restart_requested = true;
            break;
        }
    }

    if restart_requested {
        drop(server);
        drop(registration);
        return restart_process(root, port);
    }

    Ok(())
}

fn restart_process(root: &Path, port: u16) -> Result<()> {
    let exe = crate::update_status::installed_executable_path()
        .or_else(|| std::env::current_exe().ok())
        .ok_or_else(|| anyhow::anyhow!("cannot locate the kog executable to restart"))?;
    let mut command = std::process::Command::new(&exe);
    command
        .arg("--port")
        .arg(port.to_string())
        .arg("--no-open")
        .arg("--")
        .arg(root);
    exec_or_spawn(&mut command)
}

#[cfg(unix)]
fn exec_or_spawn(command: &mut std::process::Command) -> Result<()> {
    use std::os::unix::process::CommandExt;
    let err = command.exec();
    Err(anyhow::anyhow!("failed to restart kog: {err}"))
}

#[cfg(not(unix))]
fn exec_or_spawn(command: &mut std::process::Command) -> Result<()> {
    command
        .spawn()
        .map_err(|err| anyhow::anyhow!("failed to restart kog: {err}"))?;
    std::process::exit(0);
}

fn find_header<'a>(headers: &'a [tiny_http::Header], name: &'static str) -> Option<&'a str> {
    headers
        .iter()
        .find(|h| h.field.equiv(name))
        .map(|h| h.value.as_str())
}

#[derive(Debug, Clone, Copy)]
pub struct RequestHeaders<'a> {
    pub host: Option<&'a str>,
    pub origin: Option<&'a str>,
}

pub fn validate_headers(
    method: &str,
    raw_url: &str,
    headers: RequestHeaders<'_>,
    port: u16,
) -> Result<(), RouteResponse> {
    if !is_valid_host(headers.host, port) {
        return Err(json_error_response(403, "forbidden host header"));
    }
    if matches!(method, "POST" | "DELETE") && !is_valid_origin(headers.origin, port) {
        return Err(json_error_response(403, "forbidden origin header"));
    }
    let requires_local_origin =
        raw_url.starts_with("/api/update/install") || raw_url.starts_with("/api/update/restart");
    if requires_local_origin && headers.origin.is_none() {
        return Err(json_error_response(
            403,
            "update action requires the local UI origin",
        ));
    }
    Ok(())
}

fn is_valid_host(host: Option<&str>, port: u16) -> bool {
    let Some(raw) = host else {
        return false;
    };
    let lower = raw.trim().to_ascii_lowercase();
    lower == format!("127.0.0.1:{port}")
        || lower == format!("localhost:{port}")
        || lower == "127.0.0.1"
        || lower == "localhost"
}

fn is_valid_origin(origin: Option<&str>, port: u16) -> bool {
    let Some(raw) = origin else {
        return true;
    };
    let lower = raw.trim().to_ascii_lowercase();
    lower == format!("http://127.0.0.1:{port}")
        || lower == format!("http://localhost:{port}")
        || (port == 80 && (lower == "http://127.0.0.1" || lower == "http://localhost"))
}

pub fn read_bounded_body(reader: &mut dyn Read) -> Result<String, RouteResponse> {
    let mut buf = Vec::new();
    if reader
        .take(MAX_BODY_BYTES + 1)
        .read_to_end(&mut buf)
        .is_err()
    {
        return Err(json_error_response(400, "failed to read request body"));
    }
    if buf.len() as u64 > MAX_BODY_BYTES {
        return Err(json_error_response(413, "request body too large"));
    }
    String::from_utf8(buf).map_err(|_| json_error_response(400, "request body must be valid UTF-8"))
}

fn json_error_response(status: u16, message: &str) -> RouteResponse {
    RouteResponse {
        status,
        content_type: "application/json; charset=utf-8",
        body: serde_json::json!({ "error": message })
            .to_string()
            .into_bytes(),
    }
}

pub fn route(
    root: &Path,
    store: &ReviewStore,
    method: &str,
    raw_url: &str,
    body: &str,
) -> RouteResponse {
    if raw_url.starts_with("/api/") {
        return handle_api(root, store, method, raw_url, body);
    }

    let path = raw_url.split('?').next().unwrap_or(raw_url);
    let asset_path = if path == "/" {
        "index.html"
    } else {
        path.trim_start_matches('/')
    };

    match Asset::get(asset_path) {
        Some(file) => RouteResponse {
            status: 200,
            content_type: content_type_for(asset_path),
            body: file.data.into_owned(),
        },
        None => RouteResponse {
            status: 404,
            content_type: "text/plain; charset=utf-8",
            body: format!("not found: {asset_path}").into_bytes(),
        },
    }
}

fn content_type_for(path: &str) -> &'static str {
    match path.rsplit('.').next().unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "js" => "text/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "svg" => "image/svg+xml",
        "json" => "application/json",
        "png" => "image/png",
        "ico" => "image/x-icon",
        "woff2" => "font/woff2",
        "woff" => "font/woff",
        _ => "application/octet-stream",
    }
}
