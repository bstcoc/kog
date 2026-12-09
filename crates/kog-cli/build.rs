use std::path::PathBuf;

fn main() {
    let manifest_dir =
        std::env::var("CARGO_MANIFEST_DIR").expect("CARGO_MANIFEST_DIR is set by cargo");
    let dist_dir = PathBuf::from(&manifest_dir).join("../../apps/app/dist");
    let index_html = dist_dir.join("index.html");

    println!("cargo:rerun-if-changed={}", dist_dir.display());

    if !index_html.exists() {
        eprintln!("error: apps/app/dist/index.html not found");
        eprintln!("Fix: bun install && bun run build");
        std::process::exit(1);
    }
}
