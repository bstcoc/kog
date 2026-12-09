use kog_cli::server::route;
use kog_core::ReviewStore;
use serde_json::Value;
use std::fs;
use tempfile::tempdir;

fn snapshot_paths(body: &[u8]) -> Vec<String> {
    let snap: Value = serde_json::from_slice(body).expect("json");
    snap["files"]
        .as_array()
        .expect("files")
        .iter()
        .map(|f| f["path"].as_str().expect("path").to_string())
        .collect()
}

#[test]
fn snapshot_is_cached_until_explicit_rescan() {
    let dir = tempdir().expect("tempdir");
    let store = ReviewStore::new();
    fs::write(dir.path().join("a.ts"), "export const a = 1;\n").expect("write");

    let first = route(dir.path(), &store, "GET", "/api/snapshot?scope=auto", "");
    assert_eq!(snapshot_paths(&first.body), vec!["a.ts"]);

    fs::write(dir.path().join("b.ts"), "export const b = 2;\n").expect("write");
    let cached = route(dir.path(), &store, "GET", "/api/snapshot?scope=auto", "");
    assert_eq!(snapshot_paths(&cached.body), vec!["a.ts"]);

    let rescanned = route(
        dir.path(),
        &store,
        "GET",
        "/api/snapshot?scope=auto&refresh=1",
        "",
    );
    let mut paths = snapshot_paths(&rescanned.body);
    paths.sort();
    assert_eq!(paths, vec!["a.ts", "b.ts"]);
}

#[test]
fn rescan_invalidates_every_cached_scope_for_the_root() {
    let dir = tempdir().expect("tempdir");
    let store = ReviewStore::new();
    fs::write(dir.path().join("a.ts"), "export const a = 1;\n").expect("write");

    route(dir.path(), &store, "GET", "/api/snapshot?scope=auto", "");
    route(dir.path(), &store, "GET", "/api/snapshot?scope=working", "");

    fs::write(dir.path().join("b.ts"), "export const b = 2;\n").expect("write");
    route(
        dir.path(),
        &store,
        "GET",
        "/api/snapshot?scope=auto&refresh=1",
        "",
    );

    let working = route(dir.path(), &store, "GET", "/api/snapshot?scope=working", "");
    let mut paths = snapshot_paths(&working.body);
    paths.sort();
    assert_eq!(paths, vec!["a.ts", "b.ts"]);
}
