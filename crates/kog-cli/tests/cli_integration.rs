use kog_cli::bridge::SessionRegistration;
use kog_cli::mcp::handle_jsonrpc_line;
use kog_cli::server::route;
use kog_core::ReviewStore;
use serde_json::{json, Value};
use std::fs;
use std::path::Path;
use std::process::Command;
use std::sync::Arc;
use std::thread;
use tempfile::tempdir;

#[path = "cli_integration/mcp_responses.rs"]
mod mcp_responses;

fn setup_git_fixture(root: &Path) {
    let run = |args: &[&str]| {
        let out = Command::new("git")
            .arg("-C")
            .arg(root)
            .args(args)
            .output()
            .expect("git");
        assert!(out.status.success(), "git {:?} failed", args);
    };
    run(&["init", "-b", "main"]);
    run(&["config", "user.email", "kog@example.com"]);
    run(&["config", "user.name", "KOG Test"]);

    fs::create_dir_all(root.join("src/auth")).expect("mkdir");
    fs::write(root.join("src/auth/login.ts"), "export const ok = true;\n").expect("write");
    fs::write(root.join("src/helper.ts"), "export const h = 1;\n").expect("write");
    run(&["add", "-A"]);
    run(&["commit", "-m", "init"]);

    fs::write(
        root.join("src/auth/login.ts"),
        "export const ok = true;\nexport const checked = false;\n",
    )
    .expect("modify");
}

#[test]
fn http_api_serves_snapshot_diff_review_state_and_notes() {
    let dir = tempdir().expect("tempdir");
    setup_git_fixture(dir.path());
    let store = ReviewStore::new();

    let index = route(dir.path(), &store, "GET", "/", "");
    assert_eq!(index.status, 200);
    assert!(index.content_type.contains("text/html"));

    let snap_res = route(dir.path(), &store, "GET", "/api/snapshot?scope=auto", "");
    assert_eq!(snap_res.status, 200);
    let snap: Value = serde_json::from_slice(&snap_res.body).expect("json");
    assert_eq!(snap["diff_scope"], "working");
    assert!(snap["files"].as_array().expect("files").len() >= 2);

    let diff_res = route(
        dir.path(),
        &store,
        "GET",
        "/api/diff?path=src%2Fauth%2Flogin.ts&scope=working",
        "",
    );
    assert_eq!(diff_res.status, 200);
    let diff_json: Value = serde_json::from_slice(&diff_res.body).expect("diff json");
    assert!(diff_json["diff"]
        .as_str()
        .expect("diff text")
        .contains("+export const checked = false;"));

    let state_res = route(
        dir.path(),
        &store,
        "POST",
        "/api/review/state",
        r#"{"path":"src/auth/login.ts","reviewed":true}"#,
    );
    assert_eq!(state_res.status, 200);
    assert!(store.is_reviewed("src/auth/login.ts"));

    let add_res = route(
        dir.path(),
        &store,
        "POST",
        "/api/review/notes",
        r#"{"path":"src/auth/login.ts","line":2,"body":"Validate session expiry"}"#,
    );
    assert_eq!(add_res.status, 201);
    let created: Value = serde_json::from_slice(&add_res.body).expect("note");
    let note_id = created["id"].as_str().expect("id");

    let list_res = route(dir.path(), &store, "GET", "/api/review/notes", "");
    let notes: Value = serde_json::from_slice(&list_res.body).expect("notes");
    assert_eq!(notes.as_array().expect("array").len(), 1);

    let del_res = route(
        dir.path(),
        &store,
        "DELETE",
        &format!("/api/review/notes/{note_id}"),
        "",
    );
    assert_eq!(del_res.status, 200);
    assert!(store.list_notes(None).is_empty());
}

#[test]
fn mcp_jsonrpc_exposes_all_four_tools() {
    let dir = tempdir().expect("tempdir");
    setup_git_fixture(dir.path());
    let store = ReviewStore::new();
    store.add_note("src/auth/login.ts", Some(2), "Add unit test");

    let init_reply = handle_jsonrpc_line(
        dir.path(),
        &store,
        &json!({"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}).to_string(),
    )
    .expect("init reply");
    let init_val: Value = serde_json::from_str(&init_reply).expect("json");
    assert_eq!(init_val["result"]["serverInfo"]["name"], "kog");

    let notif = handle_jsonrpc_line(
        dir.path(),
        &store,
        &json!({"jsonrpc":"2.0","method":"notifications/initialized"}).to_string(),
    );
    assert!(notif.is_none());

    let list_reply = handle_jsonrpc_line(
        dir.path(),
        &store,
        &json!({"jsonrpc":"2.0","id":2,"method":"tools/list"}).to_string(),
    )
    .expect("list reply");
    let list_val: Value = serde_json::from_str(&list_reply).expect("json");
    let tool_names: Vec<&str> = list_val["result"]["tools"]
        .as_array()
        .expect("tools")
        .iter()
        .filter_map(|t| t["name"].as_str())
        .collect();
    assert_eq!(
        tool_names,
        vec![
            "kog_diff_radar",
            "kog_xray",
            "kog_file_health",
            "kog_review_notes"
        ]
    );

    let radar = call_mcp_tool(
        dir.path(),
        &store,
        "kog_diff_radar",
        json!({"scope": "auto"}),
    );
    assert_eq!(radar["diff_scope"], "working");
    assert_eq!(radar["changed_count"], 1);

    let xray = call_mcp_tool(dir.path(), &store, "kog_xray", json!({"dir": "src/auth"}));
    assert_eq!(xray["total_matched"], 1);

    let health = call_mcp_tool(
        dir.path(),
        &store,
        "kog_file_health",
        json!({"path": "src/auth/login.ts"}),
    );
    assert_eq!(health.get("diff_error"), Some(&Value::Null));
    assert_eq!(health["file"]["path"], "src/auth/login.ts");
    assert_eq!(health["notes"].as_array().expect("notes").len(), 1);
    assert!(health["diff"].as_str().expect("diff").contains("checked"));

    let notes = call_mcp_tool(
        dir.path(),
        &store,
        "kog_review_notes",
        json!({"action": "list"}),
    );
    assert_eq!(notes["count"], 1);
    let cleared = call_mcp_tool(
        dir.path(),
        &store,
        "kog_review_notes",
        json!({"action": "clear"}),
    );
    assert_eq!(cleared["cleared"], 1);
}

#[test]
fn mcp_bridges_review_notes_from_live_ui_server() {
    let dir = tempdir().expect("tempdir");
    setup_git_fixture(dir.path());
    let root = dir.path().to_path_buf();

    let ui_store = Arc::new(ReviewStore::new());
    ui_store.add_note("src/auth/login.ts", Some(1), "From live UI");

    let server = Arc::new(tiny_http::Server::http("127.0.0.1:0").expect("bind"));
    let port = server.server_addr().to_ip().expect("ip").port();
    let _reg = SessionRegistration::register(&root, port).expect("register session");

    let srv_handle = Arc::clone(&server);
    let root_bg = root.clone();
    let store_bg = Arc::clone(&ui_store);
    let bg = thread::spawn(move || {
        for _ in 0..2 {
            let Ok(mut req) = srv_handle.recv() else {
                break;
            };
            let method = req.method().as_str().to_string();
            let url = req.url().to_string();
            let mut body = String::new();
            let _ = req.as_reader().read_to_string(&mut body);
            let res = route(&root_bg, &store_bg, &method, &url, &body);
            let header = tiny_http::Header::from_bytes(&b"Content-Type"[..], res.content_type)
                .expect("header");
            let _ = req.respond(
                tiny_http::Response::from_data(res.body)
                    .with_status_code(res.status)
                    .with_header(header),
            );
        }
    });

    let mcp_store = ReviewStore::new();
    let listed = call_mcp_tool(
        &root,
        &mcp_store,
        "kog_review_notes",
        json!({"action": "list"}),
    );
    assert_eq!(listed["review_source"], "ui_bridge");
    assert_eq!(listed["bridge_status"], "connected");
    assert_eq!(listed["count"], 1);
    assert_eq!(listed["notes"][0]["body"], "From live UI");

    let cleared = call_mcp_tool(
        &root,
        &mcp_store,
        "kog_review_notes",
        json!({"action": "clear"}),
    );
    assert_eq!(cleared["cleared"], 1);
    assert!(ui_store.list_notes(None).is_empty());

    let _ = bg.join();
}

fn call_mcp_tool(root: &Path, store: &ReviewStore, name: &str, args: Value) -> Value {
    let req = json!({
        "jsonrpc": "2.0",
        "id": 99,
        "method": "tools/call",
        "params": { "name": name, "arguments": args }
    });
    let reply = handle_jsonrpc_line(root, store, &req.to_string()).expect("tool reply");
    let val: Value = serde_json::from_str(&reply).expect("valid json");
    assert!(
        val["result"]["isError"].is_null(),
        "tool {name} returned error: {val}"
    );
    val["result"]["structuredContent"].clone()
}
