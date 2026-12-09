use crate::update::{
    archive_name, download, expected_checksum, release_asset_url, target_triple, verify_checksum,
    Release, INSTALL_SCRIPT_URL,
};
use anyhow::{anyhow, bail, Context, Result};
use flate2::read::GzDecoder;
use std::fs::{self, File};
use std::io::{ErrorKind, Read, Write};
use std::path::{Path, PathBuf};
use tempfile::NamedTempFile;

const BINARY_NAME: &str = "kog";
const MAX_BINARY_BYTES: u64 = 128 * 1024 * 1024;

pub fn install_release(release: &Release) -> Result<PathBuf> {
    let target = target_triple().ok_or_else(|| {
        anyhow!(
            "self-update is not supported on {}-{}",
            std::env::consts::OS,
            std::env::consts::ARCH
        )
    })?;
    let asset = archive_name(target);
    let checksums = download(&release_asset_url(&release.tag, "checksums.txt"))?;
    let expected = expected_checksum(&String::from_utf8_lossy(&checksums), &asset)?;
    let archive = download(&release_asset_url(&release.tag, &asset))?;
    verify_checksum(&archive, &expected)?;
    let binary = extract_binary(&archive)?;
    let exe = std::env::current_exe()
        .and_then(fs::canonicalize)
        .context("cannot locate the running kog executable")?;
    replace_executable(&exe, &binary)?;
    Ok(exe)
}

pub fn extract_binary(archive: &[u8]) -> Result<Vec<u8>> {
    let mut entries = tar::Archive::new(GzDecoder::new(archive));
    for entry in entries.entries().context("invalid release archive")? {
        let entry = entry.context("invalid release archive entry")?;
        let is_binary = entry.header().entry_type().is_file()
            && entry.path().ok().is_some_and(|p| {
                p.as_ref() == Path::new(BINARY_NAME) || p.as_ref() == Path::new("./kog")
            });
        if is_binary {
            let mut bytes = Vec::new();
            entry
                .take(MAX_BINARY_BYTES + 1)
                .read_to_end(&mut bytes)
                .context("cannot read kog binary from archive")?;
            if bytes.len() as u64 > MAX_BINARY_BYTES {
                bail!("kog binary in release archive exceeds {MAX_BINARY_BYTES} bytes");
            }
            return Ok(bytes);
        }
    }
    bail!("release archive does not contain a root {BINARY_NAME} binary")
}

pub fn replace_executable(exe: &Path, binary: &[u8]) -> Result<()> {
    let dir = exe
        .parent()
        .ok_or_else(|| anyhow!("{} has no parent directory", exe.display()))?;
    stage_and_swap(dir, exe, binary).map_err(|err| explain_permission(err, dir))
}

fn stage_and_swap(dir: &Path, exe: &Path, binary: &[u8]) -> Result<()> {
    let mut staged = NamedTempFile::new_in(dir)
        .with_context(|| format!("cannot create a temporary file in {}", dir.display()))?;
    staged.write_all(binary)?;
    set_executable(staged.as_file())?;
    staged.as_file().sync_all()?;
    staged
        .persist(exe)
        .map_err(|err| anyhow!(err.error).context(format!("cannot replace {}", exe.display())))?;
    Ok(())
}

#[cfg(unix)]
fn set_executable(file: &File) -> Result<()> {
    use std::os::unix::fs::PermissionsExt;
    file.set_permissions(fs::Permissions::from_mode(0o755))?;
    Ok(())
}

#[cfg(not(unix))]
fn set_executable(_file: &File) -> Result<()> {
    Ok(())
}

fn explain_permission(err: anyhow::Error, dir: &Path) -> anyhow::Error {
    let denied = err
        .chain()
        .filter_map(|cause| cause.downcast_ref::<std::io::Error>())
        .any(|io| io.kind() == ErrorKind::PermissionDenied);
    if denied {
        anyhow!(
            "no write permission for {}. Re-run with elevated rights (sudo kog update) or reinstall: curl -fsSL {INSTALL_SCRIPT_URL} | sh",
            dir.display()
        )
    } else {
        err
    }
}
