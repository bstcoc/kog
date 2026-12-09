use crate::update::{
    current_version, fetch_latest_release, is_newer, update_check_disabled, Release,
    CURRENT_VERSION,
};
use crate::update_install::install_release;
use serde::Serialize;
use std::path::PathBuf;
use std::sync::{Mutex, MutexGuard, OnceLock, PoisonError};
use std::time::{Duration, Instant};

const CHECK_TTL: Duration = Duration::from_secs(6 * 60 * 60);
const RETRY_AFTER_FAILURE: Duration = Duration::from_secs(15 * 60);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum UpdateStatus {
    Disabled,
    Checking,
    UpToDate,
    Unavailable,
    Available,
    Installing,
    Installed,
    Restarting,
    Error,
}

#[derive(Debug, Clone, Serialize)]
pub struct UpdateState {
    pub status: UpdateStatus,
    pub current_version: &'static str,
    pub latest_version: Option<String>,
    pub release_url: Option<String>,
    pub message: Option<String>,
}

#[derive(Default)]
struct Tracker {
    release: Option<Release>,
    status: Option<UpdateStatus>,
    message: Option<String>,
    installed_path: Option<PathBuf>,
    next_check: Option<Instant>,
}

fn tracker() -> MutexGuard<'static, Tracker> {
    static TRACKER: OnceLock<Mutex<Tracker>> = OnceLock::new();
    TRACKER
        .get_or_init(Mutex::default)
        .lock()
        .unwrap_or_else(PoisonError::into_inner)
}

pub fn update_state() -> UpdateState {
    if update_check_disabled() {
        return snapshot(&Tracker {
            status: Some(UpdateStatus::Disabled),
            ..Tracker::default()
        });
    }
    let mut t = tracker();
    let due = t.next_check.is_none_or(|at| Instant::now() >= at);
    let busy = matches!(
        t.status,
        Some(
            UpdateStatus::Checking
                | UpdateStatus::Installing
                | UpdateStatus::Installed
                | UpdateStatus::Restarting
        )
    );
    if due && !busy {
        t.status = Some(UpdateStatus::Checking);
        std::thread::spawn(run_check);
    }
    snapshot(&t)
}

fn run_check() {
    let outcome = fetch_latest_release();
    let mut t = tracker();
    match outcome {
        Ok(release) => {
            let newer = is_newer(&release.version, &current_version());
            t.status = Some(if newer {
                UpdateStatus::Available
            } else {
                UpdateStatus::UpToDate
            });
            t.release = Some(release);
            t.message = None;
            t.next_check = Some(Instant::now() + CHECK_TTL);
        }
        Err(err) => {
            t.status = Some(UpdateStatus::Unavailable);
            t.message = Some(format!("{err:#}"));
            t.next_check = Some(Instant::now() + RETRY_AFTER_FAILURE);
        }
    }
}

pub fn install_available_update() -> Result<UpdateState, UpdateState> {
    let mut t = tracker();
    let ready = matches!(
        t.status,
        Some(UpdateStatus::Available | UpdateStatus::Error)
    );
    let Some(release) = t
        .release
        .clone()
        .filter(|r| ready && is_newer(&r.version, &current_version()))
    else {
        return Err(snapshot(&t));
    };
    t.status = Some(UpdateStatus::Installing);
    t.message = None;
    std::thread::spawn(move || run_install(&release));
    Ok(snapshot(&t))
}

fn run_install(release: &Release) {
    let outcome = install_release(release);
    let mut t = tracker();
    match outcome {
        Ok(path) => {
            t.status = Some(UpdateStatus::Installed);
            t.installed_path = Some(path);
            t.message = Some(format!("Updated to {} — click to restart KOG", release.tag));
        }
        Err(err) => {
            t.status = Some(UpdateStatus::Error);
            t.message = Some(format!("{err:#}"));
        }
    }
}

pub fn request_restart() -> Result<UpdateState, UpdateState> {
    let mut t = tracker();
    if t.status != Some(UpdateStatus::Installed) {
        return Err(snapshot(&t));
    }
    t.status = Some(UpdateStatus::Restarting);
    t.message = Some("Restarting KOG…".to_string());
    Ok(snapshot(&t))
}

pub fn installed_executable_path() -> Option<PathBuf> {
    tracker().installed_path.clone()
}

fn snapshot(t: &Tracker) -> UpdateState {
    UpdateState {
        status: t.status.unwrap_or(UpdateStatus::Checking),
        current_version: CURRENT_VERSION,
        latest_version: t.release.as_ref().map(|r| r.version.to_string()),
        release_url: t.release.as_ref().map(|r| r.url.clone()),
        message: t.message.clone(),
    }
}
