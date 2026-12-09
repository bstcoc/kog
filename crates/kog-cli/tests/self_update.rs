use flate2::write::GzEncoder;
use flate2::Compression;
use kog_cli::update::{
    archive_name, expected_checksum, is_newer, parse_release, release_asset_url, sha256_hex,
    verify_checksum,
};
use kog_cli::update_install::{extract_binary, replace_executable};
use semver::Version;
use std::fs;

fn tar_gz(entries: &[(&str, &[u8])]) -> Vec<u8> {
    let mut builder = tar::Builder::new(GzEncoder::new(Vec::new(), Compression::fast()));
    for (path, data) in entries {
        let mut header = tar::Header::new_gnu();
        header.set_size(data.len() as u64);
        header.set_mode(0o755);
        header.set_cksum();
        builder
            .append_data(&mut header, path, *data)
            .expect("append");
    }
    builder.into_inner().expect("tar").finish().expect("gzip")
}

fn v(raw: &str) -> Version {
    Version::parse(raw).expect("semver")
}

#[test]
fn compares_semver_and_ignores_prereleases() {
    assert!(is_newer(&v("0.3.0"), &v("0.2.0")));
    assert!(is_newer(&v("0.10.0"), &v("0.9.9")));
    assert!(!is_newer(&v("0.2.0"), &v("0.2.0")));
    assert!(!is_newer(&v("0.1.9"), &v("0.2.0")));
    assert!(!is_newer(&v("0.3.0-rc.1"), &v("0.2.0")));
}

#[test]
fn parses_latest_release_payload_and_builds_official_urls() {
    let release = parse_release(
        r#"{"tag_name":"v0.3.0","html_url":"https://github.com/bstcoc/kog/releases/tag/v0.3.0","assets":[]}"#,
    )
    .expect("release");
    assert_eq!(release.version, v("0.3.0"));
    assert_eq!(release.tag, "v0.3.0");
    assert!(parse_release(r#"{"tag_name":"nightly","html_url":"x"}"#).is_err());
    assert!(parse_release("not json").is_err());
    assert_eq!(
        release_asset_url(&release.tag, &archive_name("aarch64-apple-darwin")),
        "https://github.com/bstcoc/kog/releases/download/v0.3.0/kog-aarch64-apple-darwin.tar.gz"
    );
}

#[test]
fn reads_checksums_and_rejects_mismatches() {
    let archive = b"archive-bytes";
    let hash = sha256_hex(archive);
    let listing = format!(
        "{}  kog-x86_64-unknown-linux-gnu.tar.gz\n{hash}  kog-aarch64-apple-darwin.tar.gz\n",
        "0".repeat(64)
    );
    let expected = expected_checksum(&listing, "kog-aarch64-apple-darwin.tar.gz").expect("entry");
    assert_eq!(expected, hash);
    assert!(verify_checksum(archive, &expected).is_ok());
    assert!(verify_checksum(b"tampered", &expected)
        .unwrap_err()
        .to_string()
        .contains("checksum mismatch"));
    assert!(expected_checksum(&listing, "kog-missing.tar.gz").is_err());
    assert!(expected_checksum("nothex  kog-a.tar.gz", "kog-a.tar.gz").is_err());
}

#[test]
fn extracts_only_the_kog_binary() {
    let archive = tar_gz(&[("README.md", b"readme"), ("kog", b"new-binary")]);
    assert_eq!(extract_binary(&archive).expect("binary"), b"new-binary");
    let dotted = tar_gz(&[("./kog", b"dotted-binary")]);
    assert_eq!(extract_binary(&dotted).expect("binary"), b"dotted-binary");
    let nested = tar_gz(&[("bin/kog", b"nested")]);
    assert!(extract_binary(&nested).is_err());
    let without = tar_gz(&[("README.md", b"readme"), ("kog-helper", b"x")]);
    assert!(extract_binary(&without).is_err());
    assert!(extract_binary(b"garbage").is_err());
}

#[test]
fn replaces_the_executable_atomically() {
    let dir = tempfile::tempdir().expect("tempdir");
    let exe = dir.path().join("kog");
    fs::write(&exe, b"old-binary").expect("write");
    replace_executable(&exe, b"new-binary").expect("replace");
    assert_eq!(fs::read(&exe).expect("read"), b"new-binary");
    let leftovers = fs::read_dir(dir.path()).expect("dir").count();
    assert_eq!(leftovers, 1);
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let mode = fs::metadata(&exe).expect("meta").permissions().mode();
        assert_eq!(mode & 0o777, 0o755);
    }
}

#[test]
fn update_endpoint_reports_disabled_when_opted_out() {
    std::env::set_var("KOG_NO_UPDATE_CHECK", "1");
    let state = kog_cli::update_status::update_state();
    let json = serde_json::to_value(&state).expect("json");
    assert_eq!(json["status"], "disabled");
    assert_eq!(json["current_version"], env!("CARGO_PKG_VERSION"));
}

#[test]
fn update_restart_returns_conflict_when_not_installed() {
    let dir = tempfile::tempdir().expect("tempdir");
    let store = kog_core::ReviewStore::new();
    let response = kog_cli::server::route(dir.path(), &store, "POST", "/api/update/restart", "");
    assert_eq!(response.status, 409);
    assert!(kog_cli::update_status::request_restart().is_err());
}
