use crate::git_exec::git_stdout;
use std::path::Path;

const SAFE_KEYS: &[&str] = &[
    "core.repositoryformatversion",
    "core.filemode",
    "core.bare",
    "core.logallrefupdates",
    "core.ignorecase",
    "core.precomposeunicode",
    "core.symlinks",
    "core.autocrlf",
    "core.eol",
    "core.sparsecheckout",
    "core.hookspath",
    "extensions.objectformat",
    "init.defaultbranch",
    "user.name",
    "user.email",
    "pull.rebase",
    "fetch.prune",
    "push.autosetupremote",
    "lfs.repositoryformatversion",
];

const SAFE_SECTION_KEYS: &[(&str, &[&str])] = &[
    (
        "remote",
        &["url", "pushurl", "fetch", "tagopt", "prune", "mirror"],
    ),
    ("branch", &["remote", "merge", "rebase", "pushremote"]),
    ("submodule", &["url", "active", "branch"]),
];

pub(crate) fn has_untrusted_config(repo: &Path) -> bool {
    let Some(out) = git_stdout(repo, &["config", "--list", "--show-scope", "--name-only"]) else {
        return true;
    };
    out.lines()
        .filter_map(|line| line.split_once('\t'))
        .any(|(scope, key)| matches!(scope, "local" | "worktree") && !is_safe_key(key))
}

fn is_safe_key(key: &str) -> bool {
    if SAFE_KEYS.contains(&key) {
        return true;
    }
    let (Some((section, _)), Some((_, name))) = (key.split_once('.'), key.rsplit_once('.')) else {
        return false;
    };
    SAFE_SECTION_KEYS
        .iter()
        .any(|(safe_section, names)| *safe_section == section && names.contains(&name))
}

#[cfg(test)]
mod tests {
    use super::is_safe_key;

    #[test]
    fn allows_only_inert_repo_keys() {
        assert!(is_safe_key("core.bare"));
        assert!(is_safe_key("remote.origin.url"));
        assert!(is_safe_key("branch.feat/x.merge"));
        assert!(!is_safe_key("filter.x.clean"));
        assert!(!is_safe_key("include.path"));
        assert!(!is_safe_key("gpg.program"));
        assert!(!is_safe_key("merge.x.driver"));
        assert!(!is_safe_key("remote.origin.uploadpack"));
    }
}
