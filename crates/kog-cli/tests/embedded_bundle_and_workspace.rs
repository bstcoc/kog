use kog_cli::server::route;
use kog_core::ReviewStore;
use serde_json::Value;
use std::fs;
use std::path::Path;
use std::process::Command;
use tempfile::tempdir;

fn init_nested_repo(repo_dir: &Path, file_rel: &str, content: &str) {
    let run = |args: &[&str]| {
        let out = Command::new("git")
            .arg("-C")
            .arg(repo_dir)
            .args(args)
            .output()
            .expect("git");
        assert!(out.status.success(), "git {:?} failed", args);
    };

    fs::create_dir_all(repo_dir).expect("mkdir repo");
    run(&["init", "-b", "main"]);
    run(&["config", "user.email", "kog@example.com"]);
    run(&["config", "user.name", "KOG Test"]);

    let target = repo_dir.join(file_rel);
    if let Some(parent) = target.parent() {
        fs::create_dir_all(parent).expect("mkdir parent");
    }
    fs::write(&target, content).expect("write source");
    fs::write(repo_dir.join(".gitignore"), "node_modules/\n").expect("write gitignore");

    let ignored = repo_dir.join("node_modules/pkg/index.js");
    fs::create_dir_all(ignored.parent().expect("ignored parent")).expect("mkdir ignored");
    fs::write(&ignored, "export const ignored = true;\n").expect("write ignored");

    run(&["add", "-A"]);
    run(&["commit", "-m", "init"]);
}

fn extract_asset_urls(html: &str) -> Vec<String> {
    let mut urls = Vec::new();
    let mut rest = html;
    while let Some(idx) = rest.find("/assets/") {
        let after = &rest[idx..];
        let end = after.find(['"', '\'', ' ', '>']).unwrap_or(after.len());
        urls.push(after[..end].to_string());
        rest = &after[end..];
    }
    urls
}

#[test]
fn embedded_web_bundle_serves_real_app_shell_and_assets() {
    let dir = tempdir().expect("tempdir");
    let store = ReviewStore::new();

    let index = route(dir.path(), &store, "GET", "/", "");
    assert_eq!(index.status, 200);
    assert!(index.content_type.contains("text/html"));

    let html = String::from_utf8(index.body).expect("utf-8 html");
    assert!(
        html.contains(r#"<div id="root">"#),
        "embedded index.html must contain the React root mount"
    );

    let asset_urls = extract_asset_urls(&html);
    assert!(
        asset_urls.iter().any(|u| u.ends_with(".js")),
        "embedded index.html must reference a built JS bundle"
    );
    assert!(
        asset_urls.iter().any(|u| u.ends_with(".css")),
        "embedded index.html must reference a built CSS bundle"
    );

    for url in asset_urls {
        let asset = route(dir.path(), &store, "GET", &url, "");
        assert_eq!(asset.status, 200, "embedded asset {url} must return 200");
        assert!(
            !asset.body.is_empty(),
            "embedded asset {url} must be non-empty"
        );
        if url.ends_with(".js") {
            assert!(asset.content_type.contains("text/javascript"));
        } else if url.ends_with(".css") {
            assert!(asset.content_type.contains("text/css"));
        }
    }
}

#[test]
fn non_git_parent_with_nested_repos_serves_valid_snapshot() {
    let parent = tempdir().expect("tempdir");
    init_nested_repo(
        &parent.path().join("service-a"),
        "src/index.ts",
        "export const a = 1;\n",
    );
    init_nested_repo(
        &parent.path().join("service-b"),
        "src/app.ts",
        "export const b = 2;\n",
    );

    let store = ReviewStore::new();
    let res = route(parent.path(), &store, "GET", "/api/snapshot?scope=auto", "");
    assert_eq!(res.status, 200);

    let snap: Value = serde_json::from_slice(&res.body).expect("snapshot json");
    assert_eq!(snap["git_available"], true);
    assert_eq!(snap["default_branch"], "main");

    let paths: Vec<&str> = snap["files"]
        .as_array()
        .expect("files array")
        .iter()
        .filter_map(|f| f["path"].as_str())
        .collect();

    assert!(paths.contains(&"service-a/src/index.ts"));
    assert!(paths.contains(&"service-b/src/app.ts"));
    assert!(
        !paths.iter().any(|p| p.contains("node_modules")),
        "nested repo gitignore must exclude node_modules"
    );
    assert!(
        !paths.iter().any(|p| p.contains("/.git/")),
        "nested .git internals must be excluded"
    );
}
