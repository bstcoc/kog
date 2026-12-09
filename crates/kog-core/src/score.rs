use crate::model::{DiffStatus, RiskSignals, RiskTier};
use crate::signals::{is_code_file, is_test_file};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ScoreOutput {
    pub risk_score: u8,
    pub risk_tier: RiskTier,
    pub reasons: Vec<String>,
}

pub fn compute_score(path: &str, diff_status: DiffStatus, signals: &RiskSignals) -> ScoreOutput {
    let mut score: u16 = 0;
    let mut reasons = Vec::new();

    score += score_churn(signals.churn_90d, &mut reasons);
    score += score_size_and_indent(signals.loc, signals.max_indent_depth, &mut reasons);
    score += score_diff_magnitude(
        diff_status,
        signals.loc,
        signals.lines_added,
        signals.lines_deleted,
        &mut reasons,
    );
    score += score_test_pairing(path, diff_status, signals, &mut reasons);
    score += score_sensitive_zones(&signals.sensitive_zones, &mut reasons);

    let risk_score = score.min(100) as u8;
    let risk_tier = tier_for_score(risk_score);

    ScoreOutput {
        risk_score,
        risk_tier,
        reasons,
    }
}

pub fn tier_for_score(score: u8) -> RiskTier {
    if score >= 60 {
        RiskTier::High
    } else if score >= 30 {
        RiskTier::Medium
    } else {
        RiskTier::Low
    }
}

fn score_churn(churn_90d: usize, reasons: &mut Vec<String>) -> u16 {
    if churn_90d >= 15 {
        reasons.push(format!("High churn: {churn_90d} commits in 90d"));
        25
    } else if churn_90d >= 8 {
        reasons.push(format!("Elevated churn: {churn_90d} commits in 90d"));
        18
    } else if churn_90d >= 4 {
        reasons.push(format!("Moderate churn: {churn_90d} commits in 90d"));
        10
    } else if churn_90d >= 2 {
        reasons.push(format!("Active churn: {churn_90d} commits in 90d"));
        4
    } else {
        0
    }
}

fn score_size_and_indent(loc: usize, max_indent: usize, reasons: &mut Vec<String>) -> u16 {
    let mut pts = 0;
    if loc >= 500 {
        reasons.push(format!("Large file: {loc} LOC"));
        pts += 12;
    } else if loc >= 250 {
        reasons.push(format!("Substantial file: {loc} LOC"));
        pts += 7;
    } else if loc >= 120 {
        pts += 3;
    }

    if max_indent >= 8 {
        reasons.push(format!("Deep nesting: max indent depth {max_indent}"));
        pts += 8;
    } else if max_indent >= 5 {
        reasons.push(format!("Nested logic: max indent depth {max_indent}"));
        pts += 4;
    }
    pts
}

fn score_diff_magnitude(
    diff_status: DiffStatus,
    loc: usize,
    added: usize,
    deleted: usize,
    reasons: &mut Vec<String>,
) -> u16 {
    if diff_status == DiffStatus::Unchanged {
        return 0;
    }
    let changed = added + deleted;
    let mut pts = if changed >= 200 {
        reasons.push(format!("Large diff: +{added}/-{deleted} lines"));
        20
    } else if changed >= 80 {
        reasons.push(format!("Substantial diff: +{added}/-{deleted} lines"));
        13
    } else if changed >= 25 {
        reasons.push(format!("Moderate diff: +{added}/-{deleted} lines"));
        6
    } else if changed >= 1 {
        2
    } else {
        0
    };

    if diff_status == DiffStatus::Modified && loc > 0 && changed >= 20 {
        let ratio = changed as f32 / loc as f32;
        if ratio >= 0.6 {
            let pct = (ratio.min(1.0) * 100.0).round() as usize;
            reasons.push(format!("Heavy rewrite: ~{pct}% of file changed"));
            pts += 5;
        }
    }
    pts
}

fn score_test_pairing(
    path: &str,
    diff_status: DiffStatus,
    signals: &RiskSignals,
    reasons: &mut Vec<String>,
) -> u16 {
    if !is_code_file(path) || is_test_file(path) {
        return 0;
    }
    match diff_status {
        DiffStatus::Added | DiffStatus::Modified => {
            if !signals.has_paired_test {
                reasons.push("No paired test file".to_string());
                15
            } else if !signals.test_touched_in_diff {
                reasons.push("Paired test not updated in diff".to_string());
                12
            } else {
                0
            }
        }
        DiffStatus::Unchanged => {
            if !signals.has_paired_test && (signals.churn_90d >= 4 || signals.loc >= 120) {
                reasons.push("No paired test file".to_string());
                6
            } else {
                0
            }
        }
        DiffStatus::Deleted => 0,
    }
}

fn score_sensitive_zones(zones: &[String], reasons: &mut Vec<String>) -> u16 {
    if zones.is_empty() {
        return 0;
    }
    reasons.push(format!("Sensitive zone: {}", zones.join(", ")));
    if zones.len() >= 2 {
        20
    } else {
        14
    }
}
