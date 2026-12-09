# Contributing to KOG

Read [`AGENTS.md`](../AGENTS.md), [`GLOSSARY.md`](../GLOSSARY.md), and [`docs/design/v2-design.md`](../docs/design/v2-design.md) before opening a pull request.

## Code contributions

- Keep every source file **≤ 300 lines** (`bun run check:size`).
- Follow **strict `kebab-case`** filenames in `apps/`, `packages/`, `tools/`, and `tests/` (`snake_case` in `crates/` for `rustc`).
- **No comments** in source files; express intent through clear naming, types, and `clap` attributes.
- Place reusable UI primitives in `packages/ui` (`@astryxdesign/core` + Tailwind CSS v4) and compose feature views in `apps/app/src/features/` from focused sub-components.
- Changes to `kog-core` Risk Signals or Git integration require unit/fixture tests in `crates/kog-core/tests/`.
- Changes to `kog-cli` HTTP endpoints or MCP tools require integration tests in `crates/kog-cli/tests/`.
- Changes to the UI, API, or CLI require passing E2E tests (`cargo build --bin kog && bun run test:e2e`).

## Done Gate

Run all applicable checks before committing:

```bash
bun run check && bun run build
cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
cargo build --bin kog && bun run test:e2e
```

## Commit messages

This project follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) in English, imperative mood:

```text
<type>(<optional scope>): <description>
```

Common scopes: `core`, `cli`, `mcp`, `ui`, `radar`, `xray`, `e2e`, `docs`, `ci`.
