use crate::api::handle_api;
use crate::bridge::SessionRegistration;
use anyhow::{bail, Result};
use kog_core::ReviewStore;
use rust_embed::RustEmbed;
use std::path::Path;
use std::sync::Arc;

#[derive(RustEmbed)]
#[folder = "../../apps/app/dist"]
struct Asset;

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
    let _registration = SessionRegistration::register(root, port);
    let store = Arc::new(ReviewStore::new());
    let url = format!("http://127.0.0.1:{port}");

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
        let mut body = String::new();
        let _ = request.as_reader().read_to_string(&mut body);

        let decision = route(root, &store, &method, &raw_url, &body);
        let header = tiny_http::Header::from_bytes(&b"Content-Type"[..], decision.content_type)
            .expect("content-type values are valid ASCII");
        let response = tiny_http::Response::from_data(decision.body)
            .with_status_code(decision.status)
            .with_header(header);
        if let Err(e) = request.respond(response) {
            eprintln!("warning: failed to respond: {e}");
        }
    }

    Ok(())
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
        _ => "application/octet-stream",
    }
}
