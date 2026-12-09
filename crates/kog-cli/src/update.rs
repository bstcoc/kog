use anyhow::{anyhow, bail, Context, Result};
use semver::Version;
use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::time::Duration;

pub const REPO: &str = "bstcoc/kog";
pub const CURRENT_VERSION: &str = env!("CARGO_PKG_VERSION");
pub const NO_UPDATE_CHECK_ENV: &str = "KOG_NO_UPDATE_CHECK";
pub const INSTALL_SCRIPT_URL: &str = "https://raw.githubusercontent.com/bstcoc/kog/main/install.sh";
const MAX_ARCHIVE_BYTES: u64 = 64 * 1024 * 1024;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Release {
    pub version: Version,
    pub tag: String,
    pub url: String,
}

#[derive(Deserialize)]
struct LatestReleaseBody {
    tag_name: String,
    html_url: String,
}

pub fn update_check_disabled() -> bool {
    std::env::var(NO_UPDATE_CHECK_ENV).is_ok_and(|v| !v.is_empty() && v != "0")
}

pub fn target_triple() -> Option<&'static str> {
    match (std::env::consts::OS, std::env::consts::ARCH) {
        ("macos", "aarch64") => Some("aarch64-apple-darwin"),
        ("macos", "x86_64") => Some("x86_64-apple-darwin"),
        ("linux", "x86_64") => Some("x86_64-unknown-linux-gnu"),
        ("linux", "aarch64") => Some("aarch64-unknown-linux-gnu"),
        _ => None,
    }
}

pub fn archive_name(target: &str) -> String {
    format!("kog-{target}.tar.gz")
}

pub fn release_asset_url(tag: &str, asset: &str) -> String {
    format!("https://github.com/{REPO}/releases/download/{tag}/{asset}")
}

pub fn current_version() -> Version {
    Version::parse(CURRENT_VERSION).expect("CARGO_PKG_VERSION is valid semver")
}

pub fn parse_release(json: &str) -> Result<Release> {
    let body: LatestReleaseBody =
        serde_json::from_str(json).context("unexpected GitHub release payload")?;
    let raw = body.tag_name.trim();
    let version = Version::parse(raw.strip_prefix('v').unwrap_or(raw))
        .with_context(|| format!("release tag {raw:?} is not semver"))?;
    Ok(Release {
        tag: format!("v{version}"),
        version,
        url: body.html_url,
    })
}

pub fn is_newer(candidate: &Version, current: &Version) -> bool {
    candidate.pre.is_empty() && candidate > current
}

pub fn expected_checksum(checksums: &str, asset: &str) -> Result<String> {
    checksums
        .lines()
        .filter_map(|line| line.split_once(char::is_whitespace))
        .find(|(_, name)| name.trim().trim_start_matches('*') == asset)
        .map(|(hash, _)| hash.trim().to_ascii_lowercase())
        .filter(|hash| hash.len() == 64 && hash.chars().all(|c| c.is_ascii_hexdigit()))
        .ok_or_else(|| anyhow!("checksums.txt has no valid SHA-256 entry for {asset}"))
}

pub fn sha256_hex(bytes: &[u8]) -> String {
    Sha256::digest(bytes)
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

pub fn verify_checksum(bytes: &[u8], expected: &str) -> Result<()> {
    let actual = sha256_hex(bytes);
    if actual != expected {
        bail!("checksum mismatch: expected {expected}, got {actual}");
    }
    Ok(())
}

fn agent(timeout: Duration) -> ureq::Agent {
    ureq::Agent::config_builder()
        .timeout_global(Some(timeout))
        .user_agent(format!("kog/{CURRENT_VERSION}"))
        .https_only(true)
        .build()
        .into()
}

pub fn fetch_latest_release() -> Result<Release> {
    let url = format!("https://api.github.com/repos/{REPO}/releases/latest");
    let body = agent(Duration::from_secs(5))
        .get(&url)
        .header("Accept", "application/vnd.github+json")
        .call()
        .map_err(|err| match err {
            ureq::Error::StatusCode(404) => anyhow!("no published kog release found on {REPO}"),
            other => anyhow!(other).context(format!("cannot reach {url}")),
        })?
        .body_mut()
        .read_to_string()
        .context("cannot read GitHub release response")?;
    parse_release(&body)
}

pub fn download(url: &str) -> Result<Vec<u8>> {
    agent(Duration::from_secs(120))
        .get(url)
        .call()
        .with_context(|| format!("cannot download {url}"))?
        .body_mut()
        .with_config()
        .limit(MAX_ARCHIVE_BYTES)
        .read_to_vec()
        .with_context(|| format!("cannot read {url}"))
}
