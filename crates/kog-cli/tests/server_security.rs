use kog_cli::server::{read_bounded_body, validate_headers};
use std::io::Cursor;

#[test]
fn enforces_loopback_host_origin_and_body_size_limits() {
    assert!(validate_headers("GET", Some("127.0.0.1:4173"), None, 4173).is_ok());
    assert!(validate_headers(
        "POST",
        Some("localhost:4173"),
        Some("http://localhost:4173"),
        4173
    )
    .is_ok());
    assert!(validate_headers("POST", Some("127.0.0.1"), None, 4173).is_ok());
    assert_eq!(
        validate_headers("GET", Some("evil.example:4173"), None, 4173)
            .unwrap_err()
            .status,
        403
    );
    assert_eq!(
        validate_headers(
            "POST",
            Some("127.0.0.1:4173"),
            Some("https://evil.example"),
            4173
        )
        .unwrap_err()
        .status,
        403
    );
    assert_eq!(
        validate_headers(
            "DELETE",
            Some("127.0.0.1:4173"),
            Some("http://127.0.0.1:9999"),
            4173
        )
        .unwrap_err()
        .status,
        403
    );

    let mut small = Cursor::new(b"{\"ok\":true}".to_vec());
    assert_eq!(
        read_bounded_body(&mut small).expect("small body"),
        "{\"ok\":true}"
    );

    let mut oversized = Cursor::new(vec![b'a'; 1024 * 1024 + 1]);
    assert_eq!(read_bounded_body(&mut oversized).unwrap_err().status, 413);
}
