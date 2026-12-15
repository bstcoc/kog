use kog_core::config::load_config;
use kog_core::score::{compute_score, tier_for_score};
use kog_core::signals::{
    find_paired_test, is_code_file, is_test_file, match_sensitive_zones, measure_text_metrics,
};
use kog_core::{DiffScope, DiffStatus, FileHealth, ReviewStore, RiskSignals, RiskTier, Snapshot};
use std::collections::HashSet;
use std::fs;
use tempfile::tempdir;

#[test]
fn measures_loc_and_language_agnostic_indentation() {
    let ts_sample = "export function run(x: number) {\n  if (x > 0) {\n    if (x > 10) {\n      return x;\n    }\n  }\n\n  return 0;\n}\n";
    let ts = measure_text_metrics(ts_sample);
    assert_eq!(ts.loc, 8);
    assert_eq!(ts.max_indent_depth, 3);
    assert!(ts.avg_indent_depth > 0.5);

    let rust_sample = "fn main() {\n    if true {\n        println!(\"hi\");\n    }\n}\n";
    let rs = measure_text_metrics(rust_sample);
    assert_eq!(rs.loc, 5);
    assert_eq!(rs.max_indent_depth, 2);

    let empty = measure_text_metrics("   \n\n\t\n");
    assert_eq!(empty.loc, 0);
    assert_eq!(empty.max_indent_depth, 0);
}

#[test]
fn detects_sibling_and_mirror_test_pairing() {
    let paths = HashSet::from([
        "src/auth/login.ts",
        "src/auth/login.test.ts",
        "src/billing/charge.py",
        "tests/test_charge.py",
        "src/orphan.rs",
        "README.md",
    ]);

    assert!(is_code_file("src/auth/login.ts"));
    assert!(!is_code_file("README.md"));
    assert!(is_test_file("src/auth/login.test.ts"));
    assert!(is_test_file("tests/test_charge.py"));
    assert!(!is_test_file("src/auth/login.ts"));

    assert_eq!(
        find_paired_test("src/auth/login.ts", &paths).as_deref(),
        Some("src/auth/login.test.ts")
    );
    assert_eq!(
        find_paired_test("src/billing/charge.py", &paths).as_deref(),
        Some("tests/test_charge.py")
    );
    assert_eq!(find_paired_test("src/orphan.rs", &paths), None);
    assert_eq!(find_paired_test("README.md", &paths), None);
}

#[test]
fn detects_uppercase_tests_and_spec_suffixes_deterministically() {
    assert!(is_test_file("Sources/FooTests.swift"));
    assert!(is_test_file("src/FooSpec.ts"));
    assert!(is_test_file("src/FooTest.java"));
    assert!(!is_test_file("src/Tests.swift"));
    assert!(!is_test_file("src/Spec.ts"));

    let paths = HashSet::from([
        "Sources/Foo.swift",
        "Tests/Zebra/FooTests.swift",
        "Tests/Alpha/FooTests.swift",
        "src/Bar.ts",
        "spec/z/BarSpec.ts",
        "spec/a/BarSpec.ts",
    ]);

    for _ in 0..8 {
        assert_eq!(
            find_paired_test("Sources/Foo.swift", &paths).as_deref(),
            Some("Tests/Alpha/FooTests.swift")
        );
        assert_eq!(
            find_paired_test("src/Bar.ts", &paths).as_deref(),
            Some("spec/a/BarSpec.ts")
        );
    }
}

#[test]
fn loads_kog_toml_and_matches_sensitive_zones() {
    let dir = tempdir().expect("tempdir");
    fs::write(
        dir.path().join(".kog.toml"),
        r#"
[scan]
churn_days = 30
ignore = ["vendor", "generated/"]

[sensitive_zones]
patterns = ["checkout", "ledger"]
"#,
    )
    .expect("write config");

    let cfg = load_config(dir.path()).expect("load config");
    assert_eq!(cfg.churn_days, 30);
    assert_eq!(cfg.ignore_paths, vec!["vendor", "generated/"]);
    assert!(cfg.sensitive_zones.contains(&"checkout".to_string()));
    assert!(cfg.sensitive_zones.contains(&"auth".to_string()));

    let hits = match_sensitive_zones("src/auth/checkout_flow.ts", &cfg.sensitive_zones);
    assert!(hits.contains(&"auth".to_string()));
    assert!(hits.contains(&"checkout".to_string()));
}

#[test]
fn computes_transparent_risk_score_and_tiers() {
    assert_eq!(tier_for_score(0), RiskTier::Low);
    assert_eq!(tier_for_score(29), RiskTier::Low);
    assert_eq!(tier_for_score(30), RiskTier::Medium);
    assert_eq!(tier_for_score(59), RiskTier::Medium);
    assert_eq!(tier_for_score(60), RiskTier::High);

    let risky_signals = RiskSignals {
        churn_90d: 16,
        loc: 520,
        max_indent_depth: 8,
        avg_indent_depth: 2.4,
        lines_added: 120,
        lines_deleted: 100,
        has_paired_test: true,
        paired_test_path: Some("example.test.ts".into()),
        test_touched_in_diff: false,
        sensitive_zones: vec!["auth".into(), "security".into()],
    };
    let high = compute_score("src/auth/security.ts", DiffStatus::Modified, &risky_signals);
    assert_eq!(high.risk_tier, RiskTier::High);
    assert!(high.risk_score >= 80);
    assert!(high.reasons.iter().any(|r| r.contains("High churn")));
    assert!(high
        .reasons
        .iter()
        .any(|r| r.contains("Paired test not updated")));
    assert!(high.reasons.iter().any(|r| r.contains("Sensitive zone")));

    let safe_signals = RiskSignals {
        churn_90d: 1,
        loc: 40,
        max_indent_depth: 2,
        avg_indent_depth: 0.8,
        lines_added: 5,
        lines_deleted: 2,
        has_paired_test: true,
        paired_test_path: Some("example.test.ts".into()),
        test_touched_in_diff: true,
        sensitive_zones: vec![],
    };
    let low = compute_score("src/format.ts", DiffStatus::Modified, &safe_signals);
    assert_eq!(low.risk_tier, RiskTier::Low);
    assert!(low.risk_score < 15);
}

#[test]
fn review_store_manages_state_and_notes_in_memory() {
    let store = ReviewStore::new();
    assert!(!store.is_reviewed("src/a.rs"));

    let st = store.set_reviewed("src/a.rs", true);
    assert!(st.reviewed);
    assert!(store.is_reviewed("src/a.rs"));
    assert_eq!(store.list_states().len(), 1);

    let n1 = store.add_note("src/a.rs", Some(42), "  Check null guard  ");
    let n2 = store.add_note("src/b.rs", None, "Add regression test");
    assert_eq!(n1.body, "Check null guard");
    assert_eq!(store.list_notes(None).len(), 2);
    assert_eq!(store.list_notes(Some("src/a.rs")).len(), 1);

    assert!(store.delete_note(&n1.id));
    assert!(!store.delete_note("note-999"));
    assert_eq!(store.list_notes(None), vec![n2]);

    assert_eq!(store.clear_notes(None), 1);
    assert!(store.list_notes(None).is_empty());

    store.set_reviewed("src/a.rs", false);
    assert!(!store.is_reviewed("src/a.rs"));
    assert!(store.list_states().is_empty());
}

#[test]
fn snapshot_serializes_cleanly_to_json() {
    let snap = Snapshot {
        root: "/tmp/demo".into(),
        diff_scope: DiffScope::Working,
        default_branch: Some("main".into()),
        git_available: true,
        files: vec![FileHealth {
            path: "src/app.ts".into(),
            diff_status: DiffStatus::Modified,
            risk_score: 42,
            risk_tier: RiskTier::Medium,
            reasons: vec!["Moderate diff: +20/-10 lines".into()],
            signals: RiskSignals::default(),
        }],
    };
    let json = serde_json::to_string(&snap).expect("serialize snapshot");
    let decoded: Snapshot = serde_json::from_str(&json).expect("deserialize snapshot");
    assert_eq!(decoded, snap);
}

#[test]
fn paired_test_path_is_optional_in_snapshot_json() {
    let signals = RiskSignals::default();
    let mut json = serde_json::to_value(&signals).unwrap();
    assert!(json.get("paired_test_path").is_none());
    assert_eq!(
        serde_json::from_value::<RiskSignals>(json.clone()).unwrap(),
        signals
    );
    json["paired_test_path"] = "tests/auth.test.ts".into();
    let matched: RiskSignals = serde_json::from_value(json).unwrap();
    assert_eq!(
        matched.paired_test_path.as_deref(),
        Some("tests/auth.test.ts")
    );
}
