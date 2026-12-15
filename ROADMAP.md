# Roadmap

KOG v2 is a local codebase risk & health scanner combining **Review Radar** (risk-ranked diff review + human-to-agent MCP loop) and **Codebase X-Ray** (3D Code City health map).

See [`docs/design/v2-design.md`](docs/design/v2-design.md) for the architecture and [`GLOSSARY.md`](GLOSSARY.md) for the domain language.

---

## Phase 0 — Foundation & Clean Slate *(done)*

Reset the repository onto a lean, agent-friendly monorepo with strict guardrails before writing application code.

- [x] Product design, [`GLOSSARY.md`](GLOSSARY.md), and foundational ADRs ([`docs/adr/`](docs/adr/))
- [x] Monorepo scaffolding: Cargo workspace (`kog-core`, `kog-cli`) + Bun / Turborepo (`apps/app`, `packages/ui`, `tools/`)
- [x] Version pins (`.node-version`, `.bun-version`, `.rust-version` / `rust-toolchain.toml`)
- [x] Quality & anti-slop toolchain: TypeScript 7 (`tsgo`), `oxlint`, `knip`, ≤ 300 LOC/file check, pre-commit hooks, CI

---

## Phase 1 — `kog-core` Risk & Health Engine *(done)*

Fast, parallel, language-agnostic Rust engine with zero AST bloat.

- [x] `.gitignore`-aware discovery + LOC & indentation depth metrics
- [x] Git integration: churn per file over a configurable window (default 90 days; generated reasons currently always read "in 90d"), automatic Diff Scope (`working` vs `branch`), per-file unified diff
- [x] Nested-repository aggregation: when the root is not itself a git repository, git repositories up to 4 levels deep are inspected and merged with repo-prefixed paths and per-repository diffs
- [x] Test Pairing detection & Sensitive Zone matching (with optional `.kog.toml` overrides)
- [x] Transparent Risk Score (`0..=100`), Risk Tier (`low` / `medium` / `high`), and exact reason strings (two low-weight contributions currently add points without a reason: +3 for files with 120–249 LOC and +2 for diffs of 1–24 changed lines)
- [x] In-memory Review State & Review Notes store + unit tests on synthetic git fixtures

---

## Phase 2 — `kog-cli` HTTP Server & MCP Server *(done)*

One binary, two surfaces, zero writes into the scanned project. (Outside the project, `kog` writes a temporary bridge session file in a user-private temp directory, and an explicit `kog update` or in-app update replaces the `kog` binary.)

- [x] `kog [ROOT]`: local `127.0.0.1:0` server serving embedded UI + JSON API (`/api/snapshot`, `/api/diff`, `/api/review/*`, `/api/update*`), with `--no-open` and `--port`
- [x] `kog mcp [ROOT]`: stdio MCP server exposing `kog_diff_radar`, `kog_xray`, `kog_file_health`, and `kog_review_notes`
- [x] Shared state bridge so Review Notes written in the UI are readable by MCP clients

---

## Phase 3 — UI/UX: Review Radar & 3D Code City *(done)*

High-craft frontend built with React 19, Vite, Tailwind CSS v4, `shadcn/ui` (Radix), and `Three.js` (`InstancedMesh`).

- [x] Design system setup in `packages/ui` (`shadcn/ui` + Radix + custom KOG tokens, Inter only)
- [x] **Review Radar**: risk-ranked file list, Diff Scope switcher, syntax-highlighted diff viewer, "Reviewed" toggle, inline/file Review Notes
- [x] **Codebase X-Ray**: interactive 3D Code City (`InstancedMesh`: clamped footprint from LOC, height = logarithmic churn + Risk Score, colour = continuous Risk Score ramp + diff roof highlight), district navigation, hover/click inspector
- [x] **Home** overview (repository stats, top Hotspots, Diff Scope summary) and a dedicated **Review Notes** section
- [x] Floating dock navigation between Home, Review Radar, Review Notes, and Codebase X-Ray
- [x] Command palette (`Cmd+K` / `Ctrl+K`) & keyboard-first review flow
- [x] Visual & UX polish pass, new KOG brand identity / logo / assets, and real-binary `e2e` test suite

---

## Phase 4 — Distribution & Beyond

- [x] Prebuilt binaries via GitHub Releases (macOS, Linux) + checksum-verified shell installer + `kog update` / in-app update
- [ ] Windows binaries
- [x] Public website & docs: `apps/landing` (Vite + React, sharing `@kog/ui`) with a landing page and 6 docs pages in 5 languages (en, fr, de, es, ja), plus `llms.txt`
- [x] Nested multi-repository scanning (see Phase 1)
- [ ] Per-repository workspace overview
- [ ] Historical health trends
