use std::fs;
use std::path::{Path, PathBuf};

fn main() {
    let manifest_dir =
        std::env::var("CARGO_MANIFEST_DIR").expect("CARGO_MANIFEST_DIR is set by cargo");
    let dist_dir = PathBuf::from(&manifest_dir).join("../../apps/app/dist");
    let index_html = dist_dir.join("index.html");
    let assets_dir = dist_dir.join("assets");

    println!("cargo:rerun-if-changed={}", dist_dir.display());
    println!("cargo:rerun-if-changed={}", index_html.display());
    println!("cargo:rerun-if-changed={}", assets_dir.display());

    if let Err(reason) = validate_dist(&dist_dir, &index_html, &assets_dir) {
        eprintln!("error: invalid embedded web bundle in apps/app/dist: {reason}");
        eprintln!("Fix: bun install && bun run build");
        std::process::exit(1);
    }
}

fn validate_dist(dist_dir: &Path, index_html: &Path, assets_dir: &Path) -> Result<(), String> {
    let html = fs::read_to_string(index_html)
        .map_err(|_| "apps/app/dist/index.html not found".to_string())?;

    if !html.contains(r#"<div id="root">"#) {
        return Err(
            "apps/app/dist/index.html is missing <div id=\"root\"> (placeholder or incomplete build)"
                .to_string(),
        );
    }

    if !assets_dir.is_dir() {
        return Err("apps/app/dist/assets directory not found".to_string());
    }

    let asset_paths = extract_asset_paths(&html);
    if !asset_paths.iter().any(|path| path.ends_with(".js")) {
        return Err(
            "apps/app/dist/index.html does not reference a built /assets/*.js bundle".to_string(),
        );
    }

    for rel_path in asset_paths {
        let full_path = dist_dir.join(&rel_path);
        if !full_path.is_file() {
            return Err(format!("referenced asset missing: {rel_path}"));
        }
    }

    Ok(())
}

fn extract_asset_paths(html: &str) -> Vec<String> {
    let mut paths = Vec::new();
    let mut rest = html;
    while let Some(idx) = rest.find("/assets/") {
        let after = &rest[idx + 1..];
        let end = after.find(['"', '\'', ' ', '>']).unwrap_or(after.len());
        let candidate = &after[..end];
        if !candidate.is_empty() {
            paths.push(candidate.to_string());
        }
        rest = &after[end..];
    }
    paths
}
