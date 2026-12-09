use std::path::Path;
use std::process::Command;

const HARDENING_CONFIG: [&str; 7] = [
    "core.fsmonitor=false",
    "core.hooksPath=/dev/null",
    "diff.external=",
    "core.pager=cat",
    "log.showSignature=false",
    "gpg.program=false",
    "core.quotepath=false",
];

fn subcommand_flags(subcommand: &str) -> &'static [&'static str] {
    match subcommand {
        "diff" => &["--no-ext-diff", "--no-textconv", "--ignore-submodules=all"],
        "status" => &["--ignore-submodules=all"],
        "log" => &["--no-show-signature", "--no-textconv"],
        _ => &[],
    }
}

fn hardened_command(root: &Path, args: &[&str]) -> Command {
    let mut cmd = Command::new("git");
    cmd.arg("-C").arg(root);
    for setting in HARDENING_CONFIG {
        cmd.args(["-c", setting]);
    }
    cmd.env("GIT_CONFIG_NOSYSTEM", "1")
        .env_remove("GIT_EXTERNAL_DIFF");
    match args.iter().position(|arg| !arg.starts_with('-')) {
        Some(idx) => {
            cmd.args(&args[..=idx])
                .args(subcommand_flags(args[idx]))
                .args(&args[idx + 1..]);
        }
        None => {
            cmd.args(args);
        }
    }
    cmd
}

pub(crate) fn git_ok(root: &Path, args: &[&str]) -> bool {
    hardened_command(root, args)
        .output()
        .is_ok_and(|out| out.status.success())
}

pub(crate) fn git_stdout(root: &Path, args: &[&str]) -> Option<String> {
    let out = hardened_command(root, args).output().ok()?;
    if !out.status.success() {
        return None;
    }
    Some(String::from_utf8_lossy(&out.stdout).into_owned())
}
