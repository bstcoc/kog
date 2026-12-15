use kog_core::{file_diff, scan_repo, DiffScope, DiffStatus, ScopeRequest};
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

fn init_committed_repo(root: &Path, file: &str, churn: usize) {
    fs::create_dir_all(root.join(file).parent().expect("parent")).expect("mkdir");
    run_git(root, &["init", "-b", "main"]);
    run_git(root, &["config", "user.email", "kog@example.com"]);
    run_git(root, &["config", "user.name", "KOG Test"]);
    for i in 0..churn {
        fs::write(root.join(file), format!("export const v = {i};\n")).expect("write");
        run_git(root, &["add", "-A"]);
        run_git(root, &["commit", "-m", &format!("change {i}")]);
    }
}

#[test]
fn aggregates_churn_and_diffs_across_nested_git_repos() {
    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    let repo_a = root.join("repo-a");
    let repo_b = root.join("group/repo-b");
    init_committed_repo(&repo_a, "src/main.ts", 3);
    init_committed_repo(&repo_b, "lib/util.ts", 2);
    fs::write(repo_a.join("src/main.ts"), "export const v = 42;\n").expect("modify");
    fs::write(root.join("notes.md"), "# workspace\n").expect("loose file");

    let snap = scan_repo(root, ScopeRequest::Auto).expect("scan");
    assert!(snap.git_available);
    assert_eq!(snap.diff_scope, DiffScope::Working);

    let file = |path: &str| {
        snap.files
            .iter()
            .find(|f| f.path == path)
            .unwrap_or_else(|| panic!("missing {path}"))
    };
    assert_eq!(file("repo-a/src/main.ts").signals.churn_90d, 3);
    assert_eq!(file("repo-a/src/main.ts").diff_status, DiffStatus::Modified);
    assert_eq!(file("group/repo-b/lib/util.ts").signals.churn_90d, 2);
    assert_eq!(file("notes.md").signals.churn_90d, 0);

    let diff = file_diff(root, ScopeRequest::Working, "repo-a/src/main.ts").expect("diff");
    assert!(diff.contains("+export const v = 42;"));
    let outside = file_diff(root, ScopeRequest::Working, "notes.md").expect("no owner");
    assert!(outside.is_empty());
}

#[test]
fn reports_git_unavailable_without_any_repository() {
    let dir = tempdir().expect("tempdir");
    fs::write(dir.path().join("main.rs"), "fn main() {}\n").expect("write");

    let snap = scan_repo(dir.path(), ScopeRequest::Auto).expect("scan");
    assert!(!snap.git_available);
    assert_eq!(snap.diff_scope, DiffScope::None);
}

#[test]
fn caps_text_metrics_for_oversized_files() {
    let dir = tempdir().expect("tempdir");
    let line = "abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnopqrstuvwxyz\n";
    let content = line.repeat(6 * 1024 * 1024 / line.len());
    fs::write(dir.path().join("huge.txt"), &content).expect("write");

    let snap = scan_repo(dir.path(), ScopeRequest::Auto).expect("scan");
    let huge = snap
        .files
        .iter()
        .find(|f| f.path == "huge.txt")
        .expect("huge");
    let full_loc = content.lines().count();
    assert!(huge.signals.loc > 0);
    assert!(huge.signals.loc < full_loc);
}

#[cfg(unix)]
#[test]
fn ignores_command_hooks_from_untrusted_nested_repo_config() {
    use std::os::unix::fs::PermissionsExt;

    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    let repo = root.join("repo-a");
    init_committed_repo(&repo, "src/main.ts", 1);
    fs::write(repo.join("src/main.ts"), "export const v = 9;\n").expect("modify");

    let marker = root.join("hook-ran");
    let hook = root.join("hook.sh");
    fs::write(&hook, format!("#!/bin/sh\ntouch '{}'\n", marker.display())).expect("hook");
    fs::set_permissions(&hook, fs::Permissions::from_mode(0o755)).expect("chmod");
    let hook_path = hook.display().to_string();
    run_git(&repo, &["config", "core.fsmonitor", &hook_path]);
    run_git(&repo, &["config", "diff.external", &hook_path]);

    scan_repo(root, ScopeRequest::Auto).expect("scan");
    file_diff(root, ScopeRequest::Working, "repo-a/src/main.ts").expect("diff");
    assert!(
        !marker.exists(),
        "untrusted git config must not run commands"
    );
}

#[cfg(unix)]
#[test]
fn skips_nested_repo_whose_config_defines_filter_commands() {
    use std::os::unix::fs::PermissionsExt;

    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    let repo = root.join("repo-a");
    init_committed_repo(&repo, "src/main.ts", 2);

    let marker = root.join("filter-ran");
    let hook = root.join("filter.sh");
    fs::write(
        &hook,
        format!("#!/bin/sh\ntouch '{}'\ncat\n", marker.display()),
    )
    .expect("hook");
    fs::set_permissions(&hook, fs::Permissions::from_mode(0o755)).expect("chmod");
    run_git(
        &repo,
        &["config", "filter.x.clean", &hook.display().to_string()],
    );
    fs::write(repo.join(".gitattributes"), "* filter=x\n").expect("attributes");
    fs::write(repo.join("src/main.ts"), "export const v = 9;\n").expect("modify");

    let snap = scan_repo(root, ScopeRequest::Auto).expect("scan");
    file_diff(root, ScopeRequest::Working, "repo-a/src/main.ts").expect("diff");
    assert!(!marker.exists(), "untrusted filter must not run");
    assert!(!snap.git_available);
}

#[test]
fn rejects_trailing_separator_paths_for_nested_diffs() {
    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    init_committed_repo(&root.join("repo-a"), "src/main.ts", 1);
    fs::write(root.join("repo-a/src/main.ts"), "export const v = 5;\n").expect("modify");

    for path in ["repo-a/", "repo-a/src/", "repo-a\\"] {
        assert!(
            file_diff(root, ScopeRequest::Working, path).is_err(),
            "{path} must be rejected"
        );
    }
}

#[test]
fn ignores_broken_nested_git_directories() {
    let dir = tempdir().expect("tempdir");
    let root = dir.path();
    fs::create_dir_all(root.join("repo-a/.git")).expect("empty git dir");
    fs::write(root.join("repo-a/main.ts"), "export const v = 1;\n").expect("write");

    let snap = scan_repo(root, ScopeRequest::Auto).expect("scan");
    assert!(!snap.git_available);
}

#[test]
fn pairs_same_stem_only_in_the_owning_nested_repository() {
    let dir = tempdir().unwrap();
    let root = dir.path();
    for repo in ["group/a", "group/b"] {
        init_committed_repo(&root.join(repo), "src/auth.ts", 1);
        fs::write(root.join(repo).join("src/auth.ts"), "export const v = 2;").unwrap();
    }
    fs::create_dir(root.join("group/b/tests")).unwrap();
    let test = "group/b/tests/auth.test.ts";
    fs::write(root.join(test), "check(2);").unwrap();
    let snap = scan_repo(root, ScopeRequest::Working).unwrap();
    let signals = |path: &str| &snap.files.iter().find(|f| f.path == path).unwrap().signals;
    let a = signals("group/a/src/auth.ts");
    assert_eq!(a.paired_test_path, None);
    assert!(!a.has_paired_test);
    assert!(!a.test_touched_in_diff);
    let b = signals("group/b/src/auth.ts");
    assert_eq!(b.paired_test_path.as_deref(), Some(test));
    assert!(b.has_paired_test);
    assert!(b.test_touched_in_diff);
}

#[test]
fn untrusted_nested_repo_stays_isolated_from_cross_repo_pairing() {
    let dir = tempdir().unwrap();
    let root = dir.path();
    init_committed_repo(&root.join("repo-a"), "src/auth.ts", 1);
    init_committed_repo(&root.join("repo-b"), "src/auth.ts", 1);
    fs::create_dir(root.join("repo-b/tests")).unwrap();
    fs::write(root.join("repo-b/tests/auth.test.ts"), "check(1);").unwrap();
    for repo in ["repo-a", "repo-b"] {
        let config_path = root.join(repo).join(".git/config");
        let mut config = fs::read_to_string(&config_path).unwrap();
        config.push_str("\n[core]\n\tfsmonitor = true\n");
        fs::write(&config_path, config).unwrap();
    }

    let snap = scan_repo(root, ScopeRequest::Auto).unwrap();
    let signals = |path: &str| &snap.files.iter().find(|f| f.path == path).unwrap().signals;
    let a = signals("repo-a/src/auth.ts");
    assert_eq!(a.paired_test_path, None);
    assert!(!a.has_paired_test);
    let b = signals("repo-b/src/auth.ts");
    assert_eq!(
        b.paired_test_path.as_deref(),
        Some("repo-b/tests/auth.test.ts")
    );
    assert!(b.has_paired_test);
}

#[test]
fn isolates_nested_tests_from_parent_sources_at_both_scan_roots() {
    let dir = tempdir().unwrap();
    let parent = dir.path().join("parent");
    let child = parent.join("modules/child");
    init_committed_repo(&parent, "src/auth.ts", 1);
    init_committed_repo(&child, "src/auth.ts", 1);
    fs::write(child.join("src/auth.test.ts"), "check(1);").unwrap();

    for (root, prefix) in [(parent.as_path(), ""), (dir.path(), "parent/")] {
        let snap = scan_repo(root, ScopeRequest::Auto).unwrap();
        let pairing = |path: &str| {
            let path = format!("{prefix}{path}");
            snap.files
                .iter()
                .find(|f| f.path == path)
                .unwrap()
                .signals
                .paired_test_path
                .as_deref()
        };
        assert_eq!(pairing("src/auth.ts"), None);
        let test = format!("{prefix}modules/child/src/auth.test.ts");
        assert_eq!(pairing("modules/child/src/auth.ts"), Some(test.as_str()));
    }
}

#[test]
fn isolates_deep_nested_repo_beyond_git_depth_cap() {
    let dir = tempdir().unwrap();
    let root = dir.path();
    let deep = root.join("a/b/c/d/deep-repo");
    init_committed_repo(root, "src/auth.ts", 1);
    init_committed_repo(&deep, "src/auth.ts", 1);
    fs::write(deep.join("src/auth.test.ts"), "check(1);").unwrap();

    let snap = scan_repo(root, ScopeRequest::Auto).unwrap();
    let pairing = |path: &str| {
        snap.files
            .iter()
            .find(|f| f.path == path)
            .unwrap()
            .signals
            .paired_test_path
            .as_deref()
    };
    assert_eq!(pairing("src/auth.ts"), None);
    assert_eq!(
        pairing("a/b/c/d/deep-repo/src/auth.ts"),
        Some("a/b/c/d/deep-repo/src/auth.test.ts")
    );
}
