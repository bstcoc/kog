use anyhow::{bail, Context, Result};
use clap::{Parser, Subcommand};
use kog_cli::update;
use std::path::PathBuf;

#[derive(Parser)]
#[command(name = "kog", version, about = "Codebase risk & health scanner")]
struct Cli {
    #[arg(default_value = ".", help = "Project root to inspect")]
    root: PathBuf,

    #[arg(long, help = "Do not open the default browser automatically")]
    no_open: bool,

    #[arg(
        long,
        default_value_t = 0,
        help = "Loopback port to bind (0 selects an available OS port)"
    )]
    port: u16,

    #[command(subcommand)]
    command: Option<Command>,
}

#[derive(Subcommand, Debug, PartialEq)]
enum Command {
    #[command(about = "Start the MCP stdio server for AI coding agents")]
    Mcp {
        #[arg(default_value = ".", help = "Project root to expose via MCP")]
        root: PathBuf,
    },
    #[command(about = "Download and install the latest kog release from GitHub")]
    Update,
}

fn main() -> Result<()> {
    let cli = Cli::parse();
    match cli.command {
        Some(Command::Mcp { root }) => kog_cli::mcp::serve(&canonicalize_root(root)?),
        Some(Command::Update) => self_update(),
        None => kog_cli::server::serve(&canonicalize_root(cli.root)?, cli.port, !cli.no_open),
    }
}

fn self_update() -> Result<()> {
    let current = update::current_version();
    let release = update::fetch_latest_release()?;
    if !update::is_newer(&release.version, &current) {
        println!("kog v{current} is up to date");
        return Ok(());
    }
    println!("Updating kog v{current} to {}…", release.tag);
    let path = kog_cli::update_install::install_release(&release)?;
    println!("Updated {} to {}", path.display(), release.tag);
    Ok(())
}

fn canonicalize_root(root: PathBuf) -> Result<PathBuf> {
    if !root.is_dir() {
        bail!("{} is not a readable directory", root.display());
    }
    root.canonicalize()
        .with_context(|| format!("cannot canonicalize {}", root.display()))
}
