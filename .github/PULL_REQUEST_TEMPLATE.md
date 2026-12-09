## What and why

<!-- What changes, and what problem it solves. Link the issue if there is one. -->

## Done Gate

- [ ] `bun run check && bun run build` passes
- [ ] `cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test` passes
- [ ] `cargo build --bin kog && bun run test:e2e` passes (if UI, API, or CLI changed)

## Areas touched

<!-- Delete the sections that don't apply. -->

- **kog-core** — unit or git fixture tests added for Risk Signals, scoring, or git diffing.
- **kog-cli / MCP** — HTTP API or MCP tool integration tests updated.
- **Review Radar / Codebase X-Ray** — verified against a real `kog` binary and covered by `e2e`.
