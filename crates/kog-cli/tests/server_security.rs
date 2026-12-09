use kog_cli::server::{read_bounded_body, validate_headers, RequestHeaders};
use std::io::Cursor;

fn check(method: &str, url: &str, host: &str, origin: Option<&str>) -> Result<(), u16> {
    let headers = RequestHeaders {
        host: Some(host),
        origin,
    };
    validate_headers(method, url, headers, 4173).map_err(|resp| resp.status)
}

#[test]
fn enforces_loopback_host_origin_and_body_size_limits() {
    assert!(check("GET", "/", "127.0.0.1:4173", None).is_ok());
    assert!(check(
        "POST",
        "/api/review/state",
        "localhost:4173",
        Some("http://localhost:4173")
    )
    .is_ok());
    assert!(check("POST", "/api/review/state", "127.0.0.1", None).is_ok());
    assert_eq!(check("GET", "/", "evil.example:4173", None), Err(403));
    assert_eq!(
        check(
            "POST",
            "/api/review/state",
            "127.0.0.1:4173",
            Some("https://evil.example")
        ),
        Err(403)
    );
    assert_eq!(
        check(
            "DELETE",
            "/api/review/notes",
            "127.0.0.1:4173",
            Some("http://127.0.0.1:9999")
        ),
        Err(403)
    );

    let mut small = Cursor::new(b"{\"ok\":true}".to_vec());
    assert_eq!(
        read_bounded_body(&mut small).expect("small body"),
        "{\"ok\":true}"
    );

    let mut oversized = Cursor::new(vec![b'a'; 1024 * 1024 + 1]);
    assert_eq!(read_bounded_body(&mut oversized).unwrap_err().status, 413);
}

#[test]
fn update_install_requires_the_local_ui_origin() {
    let url = "/api/update/install";
    assert_eq!(check("POST", url, "127.0.0.1:4173", None), Err(403));
    assert_eq!(
        check("POST", url, "127.0.0.1:4173", Some("https://evil.example")),
        Err(403)
    );
    assert!(check("POST", url, "127.0.0.1:4173", Some("http://127.0.0.1:4173")).is_ok());
}

#[test]
fn update_restart_requires_the_local_ui_origin() {
    let url = "/api/update/restart";
    assert_eq!(check("POST", url, "127.0.0.1:4173", None), Err(403));
    assert_eq!(
        check("POST", url, "127.0.0.1:4173", Some("https://evil.example")),
        Err(403)
    );
    assert_eq!(
        check("POST", url, "127.0.0.1:4173", Some("http://127.0.0.1:9999")),
        Err(403)
    );
    assert!(check("POST", url, "127.0.0.1:4173", Some("http://127.0.0.1:4173")).is_ok());
    assert!(check("POST", url, "localhost:4173", Some("http://localhost:4173")).is_ok());
}
