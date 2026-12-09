use anyhow::{bail, Context, Result};
use clap::{Parser, Subcommand};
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
}

fn main() -> Result<()> {
    let cli = Cli::parse();
    match cli.command {
        Some(Command::Mcp { root }) => kog_cli::mcp::serve(&canonicalize_root(root)?),
        None => kog_cli::server::serve(&canonicalize_root(cli.root)?, cli.port, !cli.no_open),
    }
}

fn canonicalize_root(root: PathBuf) -> Result<PathBuf> {
    if !root.is_dir() {
        bail!("{} is not a readable directory", root.display());
    }
    root.canonicalize()
        .with_context(|| format!("cannot canonicalize {}", root.display()))
}
