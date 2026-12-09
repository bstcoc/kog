# KOG v2 — Design

- **Status**: accepted
- **Scope**: Local codebase risk & health scanner — **Review Radar** + **Codebase X-Ray** — shipped as a single Rust binary with an embedded React/TypeScript UI and a built-in MCP server.
- **Glossary**: [`GLOSSARY.md`](../../GLOSSARY.md)

---

## 1. Product Vision

> **KOG shows what is heating up in your repository and what is risky in the changes you or your AI agents just made.**

When AI coding agents touch 15 files in a single turn, a flat alphabetical `git diff` hides risk. Conversely, a 2,000-node file-import hairball is visually impressive for 30 seconds and rarely useful day-to-day.

KOG v2 unifies two complementary views powered by one deterministic, language-agnostic engine:

1. **Review Radar** *(diff-first)* — Automatically detects the active **Diff Scope** (local working tree if dirty, otherwise current branch vs default branch, with a switcher in the UI). Ranks changed files by **Risk Score** (`high` / `medium` / `low`) with exact, human-readable reasons. The reviewer inspects diffs, marks files as reviewed, and leaves **Review Notes** that AI agents pull via MCP to fix issues directly.
2. **Codebase X-Ray** *(repo-wide)* — Renders the entire repository as an interactive **3D Code City** (`Three.js` `InstancedMesh`) alongside a ranked Hotspots list:
   - Directories = districts
   - Footprint area = file size (LOC)
   - Building height = 90-day git churn
   - Colour / glow = Risk Score & active diff highlight

---

## 2. Deterministic Risk Signals (v2.0)

Zero LLMs, zero heavy AST parsers, works on **every programming language** out of the box. Every score is transparent and auditable:

| # | Signal | How it is measured | Why it matters |
| --- | --- | --- | --- |
| 1 | **Git Churn** | Commit count touching the file over the last 90 days | Frequently modified files are statistically defect hotspots |
| 2 | **Size & Indentation** | Line count (LOC) + max/average indentation depth | Language-agnostic proxy for structural complexity |
| 3 | **Diff Magnitude** | Lines added/deleted + rewrite ratio in active Diff Scope | Large edits and full rewrites carry higher review risk |
| 4 | **Test Pairing** | Presence of a sibling/mirror test file (`*.test.*`, `*.spec.*`, `*_test.*`, `tests/…`) and whether the diff updated it | Source changes without matching test changes deserve closer inspection |
| 5 | **Sensitive Zones** | Configurable path patterns (defaults: `auth`, `security`, `migration`, `schema`, `payment`, `billing`, `.github/workflows`, manifests) | High-blast-radius infrastructure and security code |

Each file emits:
- `risk_score` (`0..=100`)
- `risk_tier` (`low` | `medium` | `high`)
- `reasons: Vec<String>` — the exact signals that pushed the score up.

---

## 3. Architecture

### 3.1 Repository Layout (Turborepo + Cargo Workspace)

```text
kog/
├── GLOSSARY.md
├── ROADMAP.md
├── Cargo.toml                  # Rust workspace
├── package.json                # Bun + Turborepo root
├── turbo.json
├── .node-version
├── .bun-version
├── rust-toolchain.toml         # + .rust-version
├── crates/
│   ├── kog-core/               # Pure analysis engine (git, scan, signals, scoring, review store)
│   │   └── src/
│   │       ├── model.rs        # Domain types (serde)
│   │       ├── discover.rs     # .gitignore-aware file discovery
│   │       ├── git.rs          # Churn (90d) + diff scope + unified diff
│   │       ├── signals.rs      # LOC, indentation, test pairing, sensitive zones
│   │       ├── score.rs        # Risk Score + Risk Tier + human reasons
│   │       └── notes.rs        # In-memory Review State & Review Notes store
│   └── kog-cli/                # Thin binary: `kog` (embedded UI server) + `kog mcp` (stdio MCP)
│       ├── build.rs            # Ensures embedded web bundle exists
│       └── src/
│           ├── main.rs         # Minimal entry (`kog` / `kog mcp`)
│           ├── server.rs       # 127.0.0.1:0 HTTP API + rust-embed static UI
│           └── mcp.rs          # MCP stdio JSON-RPC server (4 tools)
├── apps/
│   └── app/                    # Vite + React 19 + TypeScript 7 (tsgo) embedded SPA
│       └── src/
│           ├── features/
│           │   ├── radar/      # Review Radar (risk list, diff viewer, review notes)
│           │   └── xray/       # Codebase X-Ray (Three.js InstancedMesh Code City + Hotspots)
│           └── lib/            # Typed API client & state
├── packages/
│   └── ui/                     # Reusable UI components built on shadcn/ui (Radix) + Tailwind CSS v4
├── tools/                      # Anti-slop & repo hygiene scripts (LOC limit, knip, oxlint, etc.)
└── docs/
    ├── design/v2-design.md
    └── adr/
```

### 3.2 Binary & Runtime Contract

- **`kog [ROOT]`**: scans `ROOT` (default `.`), binds an HTTP server on `127.0.0.1:0` (loopback only, OS-assigned port), prints the URL, opens the default browser. Never writes files into the scanned project.
- **`kog mcp [ROOT]`**: starts an MCP server over `stdio` exposing 4 tools:
  1. `kog_diff_radar` — active diff ranked by Risk Score with exact reasons.
  2. `kog_xray` — top repository Hotspots (filterable by directory or signal).
  3. `kog_file_health(path)` — full signal breakdown for one file.
  4. `kog_review_notes` — reads Review Notes left in the UI (and allows clearing/acknowledging once addressed).
- **`kog update`**: downloads the latest GitHub Release asset for the current target (`kog-<target>.tar.gz`), verifies its SHA-256 against `checksums.txt`, and atomically replaces the running executable.
- **Network boundary**: scanning, scoring, Review Notes, and MCP never leave the machine (no code or repository metadata sent, no telemetry, no LLM calls). The only outbound request is the optional HTTPS update check against GitHub Releases (`bstcoc/kog`), disabled with `KOG_NO_UPDATE_CHECK=1`.
- **No Docker required**: KOG is a local single-binary tool that reads the filesystem and `.git` directly.

### 3.3 HTTP API (Localhost Only)

| Endpoint | Purpose |
| --- | --- |
| `GET /api/snapshot?scope=auto\|working\|branch` | Full X-Ray + Review Radar payload for the repo |
| `GET /api/diff?path=...&scope=...` | Unified diff for a single changed file |
| `POST /api/review/state` | Toggle `reviewed` state for a file |
| `GET /api/review/notes` / `POST /api/review/notes` / `DELETE /api/review/notes/:id` | Manage Review Notes shared with MCP |
| `GET /api/update` | Cached, non-blocking check of `bstcoc/kog` latest release (6 h TTL, 5 s timeout; `KOG_NO_UPDATE_CHECK=1` disables it) |
| `POST /api/update/install` | Installs the official release asset for the current target after SHA-256 verification; requires the local UI `Origin` |

---

## 4. Engineering Standards & Anti-Slop Guardrails

This repository is engineered to stay small, fast, and healthy for both humans and AI agents:

- **Strict file size cap**: **≤ 300 lines per source file** (enforced by `tools/check-file-size.ts` in pre-commit and CI).
- **Mandatory modular decomposition**: UI split into reusable primitives (`packages/ui` on `shadcn/ui` + Radix) and small feature components (`apps/app/src/features/*`).
- **Tooling**: Bun (latest), Turborepo, TypeScript 7 (`tsgo`), `oxlint`, `knip` (zero dead files/exports/deps), `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test`, `gitleaks`.
- **Pinned versions**: `.node-version`, `.bun-version`, `.rust-version` / `rust-toolchain.toml`.
- **Pre-commit hooks**: run formatting, lint, `knip`, and anti-slop checks before every commit.
