build:
    bun install
    bun run build
    cargo build --release

check-web:
    bun run check

check-rust:
    cargo fmt --all -- --check
    cargo clippy --all-targets -- -D warnings
    cargo test --workspace

test-e2e:
    bun run build
    cargo build --bin kog
    bun run test:e2e

check: check-web check-rust test-e2e

dev:
    bun run dev

refresh:
    bun run build
    cargo build --bin kog

install: build
    cargo install --path crates/kog-cli
