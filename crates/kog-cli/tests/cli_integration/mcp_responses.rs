use super::{call_mcp_tool, setup_git_fixture};
use kog_cli::{bridge::SessionRegistration, mcp_tools::call_tool};
use kog_core::ReviewStore;
use serde_json::json;
use std::fs;
use std::io::{Read, Write};
use std::net::TcpListener;
use std::time::{Duration, Instant};
use tempfile::tempdir;

#[test]
fn radar_pages_preserve_totals_and_order() {
    let dir = tempdir().unwrap();
    let root = dir.path();
    setup_git_fixture(root);
    fs::write(root.join("src/helper.ts"), "changed\n").unwrap();
    fs::write(root.join("new.ts"), "new\n").unwrap();
    let store = ReviewStore::new();
    let radar = |args| call_mcp_tool(root, &store, "kog_diff_radar", args);
    let all = radar(json!({}));
    for (offset, count, truncated) in [(0, 2, true), (2, 1, false), (4, 0, false)] {
        let page = radar(json!({"limit": 2, "offset": offset}));
        assert_eq!(page["total_changed"], 3);
        assert_eq!(page["changed_count"], 3);
        assert_eq!(page["returned_count"], count);
        assert_eq!(page["truncated"], truncated);
        assert_eq!(page["files"].as_array().unwrap().len(), count);
        for i in 0..count {
            assert_eq!(page["files"][i], all["files"][offset + i]);
        }
    }
}

#[test]
fn radar_fingerprint_tracks_the_full_ranking_across_pages() {
    let dir = tempdir().unwrap();
    let root = dir.path();
    setup_git_fixture(root);
    fs::write(root.join("new.ts"), "new\n").unwrap();
    let store = ReviewStore::new();
    let page = |offset| {
        call_mcp_tool(
            root,
            &store,
            "kog_diff_radar",
            json!({"limit": 1, "offset": offset}),
        )
    };
    let first = page(0);
    let fingerprint = first["snapshot_fingerprint"].as_str().unwrap();
    assert_eq!(fingerprint.len(), 64);
    assert!(fingerprint.bytes().all(|byte| byte.is_ascii_hexdigit()));
    assert_eq!(first["truncated"], true);
    assert_eq!(page(1)["snapshot_fingerprint"], fingerprint);

    fs::write(root.join("src/helper.ts"), "changed\n").unwrap();
    let next = page(1);
    assert_ne!(next["snapshot_fingerprint"].as_str().unwrap(), fingerprint);
}

#[test]
fn invalid_pagination_is_rejected() {
    let dir = tempdir().unwrap();
    let store = ReviewStore::new();
    for tool in ["kog_diff_radar", "kog_xray"] {
        for limit in [json!(0), json!(201), json!(-1), json!(1.5), json!("1")] {
            assert!(call_tool(dir.path(), &store, tool, &json!({"limit": limit})).is_err());
        }
    }
    assert!(call_tool(dir.path(), &store, "kog_diff_radar", &json!({"offset": -1})).is_err());
}

#[test]
fn review_tools_identify_local_fallback() {
    let dir = tempdir().unwrap();
    let root = dir.path();
    setup_git_fixture(root);
    let store = ReviewStore::new();
    let check = |status: &str| {
        for (tool, args) in [
            ("kog_diff_radar", json!({})),
            ("kog_file_health", json!({"path":"src/helper.ts"})),
            ("kog_review_notes", json!({})),
            (
                "kog_review_notes",
                json!({"action":"delete","id":"missing"}),
            ),
            ("kog_review_notes", json!({"action":"clear"})),
        ] {
            let response = call_mcp_tool(root, &store, tool, args);
            assert_eq!(response["review_source"], "local_store");
            assert_eq!(response["bridge_status"], status);
        }
    };
    check("no_active_session");
    let _session = SessionRegistration::register(root, 0).unwrap();
    check("unreachable");
}

#[test]
fn file_health_reports_unreadable_diff() {
    let dir = tempdir().unwrap();
    setup_git_fixture(dir.path());
    fs::write(dir.path().join("broken.txt"), b"invalid\xff").unwrap();
    let health = call_mcp_tool(
        dir.path(),
        &ReviewStore::new(),
        "kog_file_health",
        json!({"path":"broken.txt"}),
    );
    assert_eq!(health["file"]["path"], "broken.txt");
    assert_eq!(health["diff"], "");
    assert!(!health["diff_error"].as_str().unwrap().is_empty());
}

#[test]
fn invalid_notes_response_falls_back_to_local_state_and_notes_together() {
    let dir = tempdir().unwrap();
    setup_git_fixture(dir.path());
    let server = tiny_http::Server::http("127.0.0.1:0").unwrap();
    let port = server.server_addr().to_ip().unwrap().port();
    let _session = SessionRegistration::register(dir.path(), port).unwrap();
    let worker = std::thread::spawn(move || {
        for body in [r#"[{"path":"src/helper.ts","reviewed":true}]"#, "{}"] {
            server
                .recv_timeout(std::time::Duration::from_secs(5))
                .unwrap()
                .unwrap()
                .respond(tiny_http::Response::from_string(body))
                .unwrap();
        }
    });
    let store = ReviewStore::new();
    store.add_note("src/helper.ts", None, "Local note");
    let health = call_mcp_tool(
        dir.path(),
        &store,
        "kog_file_health",
        json!({"path":"src/helper.ts"}),
    );
    worker.join().unwrap();
    assert_eq!(health["review_source"], "local_store");
    assert_eq!(health["bridge_status"], "invalid_response");
    assert_eq!(health["reviewed"], false);
    assert_eq!(health["notes"][0]["body"], "Local note");
}

fn serve_raw_once(raw_response: &'static [u8]) -> (u16, std::thread::JoinHandle<()>) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let port = listener.local_addr().unwrap().port();
    let handle = std::thread::spawn(move || {
        listener.set_nonblocking(true).unwrap();
        let timeout = Duration::from_secs(5);
        let deadline = Instant::now() + timeout;
        let mut stream = loop {
            match listener.accept() {
                Ok((stream, _)) => break stream,
                Err(error) if error.kind() == std::io::ErrorKind::WouldBlock => {
                    assert!(Instant::now() < deadline, "bridge connection timed out");
                    std::thread::sleep(Duration::from_millis(5));
                }
                Err(error) => panic!("bridge accept failed: {error}"),
            }
        };
        stream.set_nonblocking(false).unwrap();
        stream.set_read_timeout(Some(timeout)).unwrap();
        stream.set_write_timeout(Some(timeout)).unwrap();
        let mut buf = [0u8; 1024];
        let _ = stream.read(&mut buf);
        let _ = stream.write_all(raw_response);
    });
    (port, handle)
}

#[test]
fn bridge_decodes_chunked_response_and_rejects_truncated_body() {
    let dir = tempdir().unwrap();
    setup_git_fixture(dir.path());
    let store = ReviewStore::new();

    let chunked = concat!(
        "HTTP/1.1 200 OK\r\n",
        "Transfer-Encoding: chunked\r\n",
        "Content-Type: application/json\r\n\r\n",
        "13\r\n[{\"id\":\"n1\",\"path\":\r\n",
        "29\r\n\"src/helper.ts\",\"line\":1,\"body\":\"Chunk\"}]\r\n",
        "0\r\n\r\n"
    )
    .as_bytes();
    let (port, worker) = serve_raw_once(chunked);
    {
        let _session = SessionRegistration::register(dir.path(), port).unwrap();
        let resp = call_mcp_tool(dir.path(), &store, "kog_review_notes", json!({}));
        assert_eq!(resp["review_source"], "ui_bridge");
        assert_eq!(resp["bridge_status"], "connected");
        assert_eq!(resp["notes"][0]["body"], "Chunk");
    }
    worker.join().unwrap();

    let truncated = concat!(
        "HTTP/1.1 200 OK\r\n",
        "Content-Length: 50\r\n",
        "Content-Type: application/json\r\n\r\n",
        "[]"
    )
    .as_bytes();
    let (port, worker) = serve_raw_once(truncated);
    {
        let _session = SessionRegistration::register(dir.path(), port).unwrap();
        let resp = call_mcp_tool(dir.path(), &store, "kog_review_notes", json!({}));
        assert_eq!(resp["review_source"], "local_store");
        assert_eq!(resp["bridge_status"], "invalid_response");
    }
    worker.join().unwrap();
}
