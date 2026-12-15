use kog_core::{file_diff, scan_repo, DiffScope, DiffStatus, KogError, RiskTier, ScopeRequest};
use std::fs;
use std::path::Path;
use std::process::Command;
use tempfile::tempdir;

fn run_git(root: &Path, args: &[&str]) {
    let out = Command::new("git")
        .arg("-C")
        .arg(root)
        .args(args)
        .output()
        .expect("git command should run");
    assert!(
        out.status.success(),
        "git {:?} failed: {}",
        args,
        String::from_utf8_lossy(&out.stderr)
    );
}

fn init_repo(root: &Path) {
    run_git(root, &["init", "-b", "main"]);
    run_git(root, &["config", "user.email", "kog@example.com"]);
    run_git(root, &["config", "user.name", "KOG Test"]);
}

fn commit_all(root: &Path, msg: &str) {
    run_git(root, &["add", "-A"]);
    run_git(root, &["commit", "-m", msg]);
}

#[test]
fn scans_non_git_directory_respecting_gitignore_and_skipping_binaries() {
    let dir = tempdir().expect("tempdir");
    fs::write(dir.path().join(".gitignore"), "ignored.ts\n").expect("gitignore");
    fs::create_dir_all(dir.path().join(".github/workflows")).expect("workflows dir");
    fs::write(dir.path().join(".github/workflows/ci.yml"), "name: CI\n").expect("ci.yml");
    fs::write(dir.path().join("ignored.ts"), "export const x = 1;\n").expect("ignored");
    fs::write(dir.path().join("image.bin"), [0u8, 159, 146, 150]).expect("binary");
    fs::write(dir.path().join("index.ts"), "export const ok = true;\n").expect("index");

    let snap = scan_repo(dir.path(), ScopeRequest::Auto).expect("scan non-git");
    assert_eq!(snap.diff_scope, DiffScope::None);
    assert_eq!(snap.default_branch, None);

    let paths: Vec<&str> = snap.files.iter().map(|f| f.path.as_str()).collect();
    assert!(paths.contains(&".github/workflows/ci.yml"));
    assert!(paths.contains(&"index.ts"));
    assert!(!paths.contains(&"ignored.ts"));
    assert!(!paths.contains(&"image.bin"));

    let ci = snap
        .files
        .iter()
        .find(|f| f.path == ".github/workflows/ci.yml")
        .expect("ci file");
    assert!(ci
        .signals
        .sensitive_zones
        .contains(&".github/workflows".to_string()));
}

#[test]
fn detects_working_diff_churn_and_ranks_risky_changes_first() {
    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    init_repo(root);

    fs::create_dir_all(root.join("src/auth")).expect("auth dir");
    fs::write(root.join("src/auth/token.ts"), "export const v = 1;\n").expect("token");
    fs::write(root.join("src/util.ts"), "export const u = 1;\n").expect("util");
    fs::write(root.join("src/util.test.ts"), "export const t = 1;\n").expect("util test");
    commit_all(root, "initial");

    for i in 2..=6 {
        fs::write(
            root.join("src/auth/token.ts"),
            format!("export const v = {i};\n"),
        )
        .expect("bump token");
        commit_all(root, &format!("churn {i}"));
    }

    let mut big_edit = String::new();
    for i in 0..130 {
        big_edit.push_str(&format!("export const line_{i} = {i};\n"));
    }
    fs::write(root.join("src/auth/token.ts"), &big_edit).expect("modify token");
    fs::write(root.join("src/new_file.ts"), "export const fresh = 1;\n").expect("new file");

    let snap = scan_repo(root, ScopeRequest::Auto).expect("scan working");
    assert_eq!(snap.diff_scope, DiffScope::Working);
    assert_eq!(snap.default_branch.as_deref(), Some("main"));

    let top = &snap.files[0];
    assert_eq!(top.path, "src/auth/token.ts");
    assert_eq!(top.diff_status, DiffStatus::Modified);
    assert_eq!(top.signals.churn_90d, 6);
    assert!(!top.signals.has_paired_test);
    assert_eq!(top.risk_tier, RiskTier::High);

    let added = snap
        .files
        .iter()
        .find(|f| f.path == "src/new_file.ts")
        .expect("new file");
    assert_eq!(added.diff_status, DiffStatus::Added);
    assert_eq!(added.signals.lines_added, 1);

    let diff_modified = file_diff(root, ScopeRequest::Auto, "src/auth/token.ts").expect("diff");
    assert!(diff_modified.contains("+export const line_0 = 0;"));

    let diff_untracked = file_diff(root, ScopeRequest::Auto, "src/new_file.ts").expect("diff");
    assert!(diff_untracked.contains("+++ b/src/new_file.ts"));
    assert!(diff_untracked.contains("+export const fresh = 1;"));
}

#[test]
fn detects_branch_diff_when_working_tree_is_clean() {
    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    init_repo(root);

    fs::create_dir_all(root.join("src")).expect("src dir");
    fs::write(root.join("src/payment.rs"), "pub fn pay() -> u32 { 1 }\n").expect("payment");
    fs::write(root.join("src/legacy.rs"), "pub fn old() {}\n").expect("legacy");
    commit_all(root, "base");

    run_git(root, &["checkout", "-b", "feat/payments"]);
    fs::write(
        root.join("src/payment.rs"),
        "pub fn pay() -> u32 {\n    let fee = 2;\n    1 + fee\n}\n",
    )
    .expect("update payment");
    fs::remove_file(root.join("src/legacy.rs")).expect("remove legacy");
    commit_all(root, "update payments and drop legacy");

    let snap = scan_repo(root, ScopeRequest::Auto).expect("scan branch");
    assert_eq!(snap.diff_scope, DiffScope::Branch);
    assert_eq!(snap.default_branch.as_deref(), Some("main"));

    let payment = snap
        .files
        .iter()
        .find(|f| f.path == "src/payment.rs")
        .expect("payment");
    assert_eq!(payment.diff_status, DiffStatus::Modified);
    assert!(payment.signals.lines_added >= 3);

    let legacy = snap
        .files
        .iter()
        .find(|f| f.path == "src/legacy.rs")
        .expect("deleted legacy should still appear in snapshot");
    assert_eq!(legacy.diff_status, DiffStatus::Deleted);

    let diff = file_diff(root, ScopeRequest::Branch, "src/payment.rs").expect("branch diff");
    assert!(diff.contains("+    let fee = 2;"));

    let working_snap = scan_repo(root, ScopeRequest::Working).expect("scan working");
    assert_eq!(working_snap.diff_scope, DiffScope::Working);
    assert!(working_snap
        .files
        .iter()
        .all(|f| f.diff_status == DiffStatus::Unchanged));
}

#[test]
fn rejects_path_traversal_in_file_diff() {
    let dir = tempdir().expect("tempdir");
    for bad in [
        "",
        ".",
        "../etc/passwd",
        "/etc/passwd",
        "./src/a.ts",
        "src/../a.ts",
    ] {
        let err = file_diff(dir.path(), ScopeRequest::Auto, bad).unwrap_err();
        assert!(
            matches!(err, KogError::InvalidPath(_)),
            "expected InvalidPath for {bad}"
        );
    }
}

#[cfg(unix)]
#[test]
fn rejects_untracked_symlink_in_file_diff() {
    use std::os::unix::fs::symlink;

    let outside = tempdir().expect("outside tempdir");
    let secret = outside.path().join("secret.txt");
    fs::write(&secret, "top-secret\n").expect("write secret");

    let dir = tempdir().expect("repo tempdir");
    let root = dir.path();
    init_repo(root);
    fs::write(root.join("index.ts"), "export const a = 1;\n").expect("index");
    commit_all(root, "init");

    symlink(&secret, root.join("leak.ts")).expect("create symlink");
    let err = file_diff(root, ScopeRequest::Working, "leak.ts").unwrap_err();
    assert!(matches!(err, KogError::InvalidPath(_)));
}

#[test]
fn treats_pathspecs_literally_in_file_diff() {
    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    init_repo(root);
    fs::create_dir_all(root.join("src")).expect("src dir");
    fs::write(root.join("src/app.ts"), "export const a = 1;\n").expect("app");
    commit_all(root, "init");

    fs::write(root.join("src/app.ts"), "export const a = 2;\n").expect("modify app");

    let glob_diff = file_diff(root, ScopeRequest::Working, "*.ts").expect("literal glob diff");
    assert!(glob_diff.is_empty());

    let magic_diff =
        file_diff(root, ScopeRequest::Working, ":(glob)**/*.ts").expect("literal magic diff");
    assert!(magic_diff.is_empty());

    let real_diff = file_diff(root, ScopeRequest::Working, "src/app.ts").expect("real diff");
    assert!(real_diff.contains("+export const a = 2;"));
}

#[test]
fn deleted_test_stays_in_diff_without_pairing_with_modified_source() {
    let dir = tempdir().unwrap();
    let root = dir.path();
    init_repo(root);
    fs::write(root.join("sum.ts"), "export const sum = 1;").unwrap();
    fs::write(root.join("sum.test.ts"), "check(1);").unwrap();
    commit_all(root, "initial pair");
    fs::write(root.join("sum.ts"), "export const sum = 2;").unwrap();
    fs::remove_file(root.join("sum.test.ts")).unwrap();

    let snap = scan_repo(root, ScopeRequest::Working).unwrap();
    assert!(snap
        .files
        .iter()
        .any(|f| f.path == "sum.test.ts" && f.diff_status == DiffStatus::Deleted));
    let source = snap.files.iter().find(|f| f.path == "sum.ts").unwrap();
    assert_eq!(source.diff_status, DiffStatus::Modified);
    assert!(!source.signals.has_paired_test);
    assert!(!source.signals.test_touched_in_diff);
    assert_eq!(source.signals.paired_test_path, None);
    assert!(source
        .reasons
        .iter()
        .any(|reason| reason == "No paired test file"));
}
