use crate::model::KogError;
use serde::Deserialize;
use std::fs;
use std::path::Path;

pub const DEFAULT_SENSITIVE_ZONES: &[&str] = &[
    "auth",
    "security",
    "migration",
    "schema",
    "payment",
    "billing",
    ".github/workflows",
    "cargo.toml",
    "package.json",
    "dockerfile",
    "docker-compose",
    ".env",
    "crypto",
    "secret",
    "rbac",
    "iam",
];

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct KogConfig {
    pub churn_days: u32,
    pub sensitive_zones: Vec<String>,
    pub ignore_paths: Vec<String>,
}

impl Default for KogConfig {
    fn default() -> Self {
        Self {
            churn_days: 90,
            sensitive_zones: DEFAULT_SENSITIVE_ZONES
                .iter()
                .map(|s| (*s).to_string())
                .collect(),
            ignore_paths: Vec::new(),
        }
    }
}

#[derive(Debug, Default, Deserialize)]
struct RawConfig {
    #[serde(default)]
    scan: RawScan,
    #[serde(default)]
    sensitive_zones: RawSensitiveZones,
}

#[derive(Debug, Default, Deserialize)]
struct RawScan {
    churn_days: Option<u32>,
    #[serde(default)]
    ignore: Vec<String>,
}

#[derive(Debug, Default, Deserialize)]
struct RawSensitiveZones {
    #[serde(default)]
    patterns: Vec<String>,
    #[serde(default)]
    replace: bool,
}

pub fn load_config(root: &Path) -> Result<KogConfig, KogError> {
    let path = root.join(".kog.toml");
    if !path.is_file() {
        return Ok(KogConfig::default());
    }

    let raw_text = fs::read_to_string(&path)?;
    let parsed: RawConfig = toml::from_str(&raw_text)
        .map_err(|err| KogError::Config(format!("{}: {err}", path.display())))?;

    let mut config = KogConfig::default();
    if let Some(days) = parsed.scan.churn_days {
        config.churn_days = days.max(1);
    }
    config.ignore_paths = parsed
        .scan
        .ignore
        .into_iter()
        .map(|p| normalize_pattern(&p))
        .filter(|p| !p.is_empty())
        .collect();

    let custom_zones: Vec<String> = parsed
        .sensitive_zones
        .patterns
        .into_iter()
        .map(|p| normalize_pattern(&p))
        .filter(|p| !p.is_empty())
        .collect();

    if parsed.sensitive_zones.replace {
        config.sensitive_zones = custom_zones;
    } else {
        for zone in custom_zones {
            if !config.sensitive_zones.contains(&zone) {
                config.sensitive_zones.push(zone);
            }
        }
    }

    Ok(config)
}

fn normalize_pattern(raw: &str) -> String {
    raw.trim().replace('\\', "/").to_ascii_lowercase()
}
