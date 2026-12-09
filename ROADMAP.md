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
- [x] Git integration: 90-day churn per file, automatic Diff Scope (`working` vs `branch`), per-file unified diff
- [x] Test Pairing detection & Sensitive Zone matching (with optional `.kog.toml` overrides)
- [x] Transparent Risk Score (`0..=100`), Risk Tier (`low` / `medium` / `high`), and exact reason strings
- [x] In-memory Review State & Review Notes store + unit tests on synthetic git fixtures

---

## Phase 2 — `kog-cli` HTTP Server & MCP Server *(done)*

One binary, two surfaces, zero disk writes.

- [x] `kog [ROOT]`: local `127.0.0.1:0` server serving embedded UI + JSON API (`/api/snapshot`, `/api/diff`, `/api/review/*`)
- [x] `kog mcp [ROOT]`: stdio MCP server exposing `kog_diff_radar`, `kog_xray`, `kog_file_health`, and `kog_review_notes`
- [x] Shared state bridge so Review Notes written in the UI are readable by MCP clients

---

## Phase 3 — UI/UX: Review Radar & 3D Code City *(done)*

High-craft frontend built with React 19, Vite, Tailwind CSS v4, `shadcn/ui` (Radix), and `Three.js` (`InstancedMesh`).

- [x] Design system setup in `packages/ui` (`shadcn/ui` + Radix + custom KOG tokens, Inter only)
- [x] **Review Radar**: risk-ranked file list, Diff Scope switcher, syntax-highlighted diff viewer, "Reviewed" toggle, inline/file Review Notes
- [x] **Codebase X-Ray**: interactive 3D Code City (`InstancedMesh`: footprint = LOC, height = churn, colour = risk + diff glow), district navigation, hover/click inspector, sortable table view
- [x] Command palette (`Cmd+K`) & keyboard-first review flow
- [x] Visual & UX polish pass, new KOG brand identity / logo / assets, and real-binary `e2e` test suite

---

## Phase 4 — Distribution & Beyond

- [x] Prebuilt binaries via GitHub Releases (macOS, Linux) + checksum-verified shell installer + `kog update` / in-app update
- [ ] Windows binaries
- [ ] Optional public website / docs (`apps/web` in Next.js sharing `packages/ui`)
- [ ] Multi-repo workspace overview & historical health trends
