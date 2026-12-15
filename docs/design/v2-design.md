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
   - Directories = districts (up to two path segments)
   - Footprint = file size (non-empty LOC), square-root scaled and clamped to a fixed min/max width
   - Building height = logarithmic git churn plus a Risk Score term, capped
   - Colour = continuous Risk Score ramp, plus a roof highlight on files changed in the active Diff Scope

---

## 2. Deterministic Risk Signals (v2.0)

Zero LLMs, zero heavy AST parsers, works on **every programming language** out of the box. Every score is deterministic and auditable; almost every point comes with a reason string (exceptions below):

| # | Signal | How it is measured | Why it matters |
| --- | --- | --- | --- |
| 1 | **Git Churn** | Commit count touching the file over the churn window (`scan.churn_days`, default 90 days) | Frequently modified files are statistically defect hotspots |
| 2 | **Size & Indentation** | Non-empty LOC + max indentation depth (average depth is measured and reported but not scored) | Language-agnostic proxy for structural complexity |
| 3 | **Diff Magnitude** | Lines added + deleted in the active Diff Scope, plus a rewrite bonus | Large edits and full rewrites carry higher review risk |
| 4 | **Test Pairing** | Presence of a paired test file for recognized source files and whether the diff updated it | Source changes without matching test changes deserve closer inspection |
| 5 | **Sensitive Zones** | Configurable path patterns (defaults: `auth`, `security`, `migration`, `schema`, `payment`, `billing`, `.github/workflows`, manifests) | High-blast-radius infrastructure and security code |

Each file emits:
- `risk_score` (`0..=100`, sum of signal points capped at 100)
- `risk_tier` (`low` < 30 ≤ `medium` < 60 ≤ `high`)
- `reasons: Vec<String>` — the signals that pushed the score up.

Scoring details (`crates/kog-core/src/score.rs`):

- **Git Churn**: `>= 15` commits: 25 · `>= 8`: 18 · `>= 4`: 10 · `>= 2`: 4. The window is configurable, but generated reasons currently always read `"… commits in 90d"`.
- **Size & Indentation**: LOC `>= 500`: 12 · `>= 250`: 7 · `>= 120`: 3 (**no reason emitted**). Max indentation depth `>= 8`: 8 · `>= 5`: 4. LOC excludes blank lines; indentation depth is leading whitespace (tab = 4 columns) divided by the smallest non-zero indent, clamped to 2–4 columns.
- **Diff Magnitude** (changed files only): changed lines `>= 200`: 20 · `>= 80`: 13 · `>= 25`: 6 · `>= 1`: 2 (**no reason emitted**). Rewrite bonus +5 when the file is `modified` (not added/deleted), LOC `> 0`, changed lines `>= 20`, and changed/LOC `>= 60%`.
- **Test Pairing** applies only to recognized source extensions (`rs`, `ts`, `tsx`, `js`, `jsx`, `mjs`, `cjs`, `py`, `go`, `swift`, `kt`, `kts`, `java`, `rb`, `php`, `c`, `cc`, `cpp`, `cxx`, `h`, `hpp`, `cs`, `ex`, `exs`, `scala`, `dart`, `zig`, `lua`, `sh`, `bash`, `zsh`) that are not themselves tests. Test files are detected by a `test`/`tests`/`__tests__`/`spec`/`specs` path segment, `.test.`/`.spec.` in the name, `_test`/`_spec` suffix, `test_` prefix, or a `Test`/`Tests`/`Spec` stem suffix. Pairing first checks siblings (`name.test.ext`, `name.spec.ext`, `name_test.ext`, `test_name.ext`, `__tests__/name.test.ext`, `__tests__/name.spec.ext`), then falls back to any test file anywhere in the repository whose lowercase stem matches (`name.test`, `name.spec`, `name_test`, `name_spec`, `test_name`, `nametest`, `nametests`, `namespec`), so same-named files in different directories can pair with the same test. Added/modified: no paired test 15 · paired test not changed in the diff 12. Unchanged: 6 only when there is no paired test and churn `>= 4` or LOC `>= 120`. Deleted: 0.
- **Sensitive Zones**: 1 matching pattern: 14 · 2+: 20 (case-insensitive substring match on the path).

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
│   │   ├── src/
│   │   │   ├── model.rs        # Domain types (serde)
│   │   │   ├── config.rs       # Optional .kog.toml loading
│   │   │   ├── discover.rs     # .gitignore-aware discovery + binary detection
│   │   │   ├── scan.rs         # Snapshot assembly (metrics, signals, scoring, ranking)
│   │   │   ├── git.rs          # Churn + Diff Scope resolution + unified diff
│   │   │   ├── git_exec.rs     # Hardened git process invocation
│   │   │   ├── git_parse.rs    # Working / branch diff collection (status + numstat)
│   │   │   ├── git_multi.rs    # Nested-repository aggregation (up to 4 levels)
│   │   │   ├── git_trust.rs    # Untrusted nested git config detection
│   │   │   ├── signals.rs      # LOC, indentation, test pairing, sensitive zones
│   │   │   ├── score.rs        # Risk Score + Risk Tier + human reasons
│   │   │   └── notes.rs        # In-memory Review State & Review Notes store
│   │   └── tests/              # Synthetic git fixtures, nested repos, scoring
│   └── kog-cli/                # Thin binary: `kog` (embedded UI server) + `kog mcp` (stdio MCP) + `kog update`
│       ├── build.rs            # Ensures embedded web bundle exists
│       ├── src/
│       │   ├── main.rs         # clap entry (`kog [ROOT] [--no-open] [--port]`, `kog mcp`, `kog update`)
│       │   ├── server.rs       # 127.0.0.1 HTTP server, header validation, rust-embed static UI, restart
│       │   ├── api.rs          # JSON API routes + snapshot cache
│       │   ├── bridge.rs       # UI ↔ MCP session bridge (temp session file + loopback HTTP)
│       │   ├── mcp.rs          # MCP stdio JSON-RPC server
│       │   ├── mcp_tools.rs    # The 4 MCP tool definitions and handlers
│       │   ├── update.rs       # GitHub Releases lookup + checksum helpers
│       │   ├── update_status.rs # Background update check / install / restart state
│       │   └── update_install.rs # Verified download + atomic binary replacement
│       └── tests/              # CLI, server security, snapshot cache, self-update, embedded bundle
├── apps/
│   ├── app/                    # Vite + React 19 + TypeScript 7 (tsgo) embedded SPA
│   │   └── src/
│   │       ├── features/
│   │       │   ├── home/       # Home overview
│   │       │   ├── radar/      # Review Radar (risk list, diff viewer, review notes)
│   │       │   ├── notes/      # Review Notes section
│   │       │   ├── xray/       # Codebase X-Ray (Three.js InstancedMesh Code City + Hotspots)
│   │       │   ├── command/    # Command palette (Cmd/Ctrl+K)
│   │       │   ├── onboarding/ # Agent onboarding prompt
│   │       │   └── shell/      # Header + floating dock
│   │       └── lib/            # Typed API client & state
│   ├── landing/                # Vite + React public landing site + docs (5 languages) + llms.txt
│   └── promo/                  # Remotion promo video
├── packages/
│   ├── ui/                     # Reusable UI components built on shadcn/ui (Radix) + Tailwind CSS v4
│   └── demo/                   # Shared demo data for landing and promo
├── tools/                      # Repo hygiene scripts (file size, anti-slop, duplication, version sync)
└── docs/
    ├── design/v2-design.md
    └── adr/
```

### 3.2 Binary & Runtime Contract

- **`kog [ROOT] [--no-open] [--port <u16>]`**: binds an HTTP server on `127.0.0.1:<port>` (loopback only; default `0` = OS-assigned port), prints the URL, and opens the default browser unless `--no-open` is passed. The repository is scanned lazily: the first `GET /api/snapshot` request for a scope triggers the scan. Never writes files into the scanned project; it registers a temporary bridge session file outside the project (see below).
- **`kog mcp [ROOT]`**: starts an MCP server over `stdio` exposing 4 tools. The three analysis tools (`kog_diff_radar`, `kog_xray`, `kog_file_health`) rescan the repository on every call (no snapshot cache); `kog_review_notes` reads or mutates notes without rescanning:
  1. `kog_diff_radar(scope?, limit?)` — changed files in the resolved Diff Scope ranked by Risk Score with available reasons and Review State.
  2. `kog_xray(dir?, signal?, limit?)` — the full risk-ranked snapshot, always scanned with `auto` scope, filtered by directory prefix. `signal`: `churn` keeps files with churn `> 0` and sorts by churn; `size` / `indent` keep all files and reorder by LOC / max indentation; `sensitive` / `untested` keep only matching files in risk order.
  3. `kog_file_health(path, scope?)` — full signal breakdown, Review State, Review Notes, and unified diff for one file.
  4. `kog_review_notes(action?, path?, id?)` — `list` (optionally by path), `delete` one note by `id`, or `clear` all notes (optionally only those for `path`).
- **UI ↔ MCP bridge**: `kog [ROOT]` writes `{pid, port}` to a session file named from a hash of the canonical root, in a user-private temp directory (`$TMPDIR/kog-sessions-$USER`, created with `0700` on Unix), and removes it on graceful exit (best-effort via `Drop`, so abrupt termination can leave a stale file). `kog mcp` for the same canonical root reads it and reads Review State and lists, deletes, or clears Review Notes over loopback HTTP; when no session is registered or the UI is unreachable, it falls back to its own in-process store (which the UI does not see).
- **`kog update`**: user-initiated. Fetches the latest GitHub Release, downloads the asset for the current target (`kog-<target>.tar.gz`) and `checksums.txt`, verifies SHA-256, and atomically replaces the running executable. It does not restart running `kog` servers.
- **Network boundary**: scanning, scoring, Review Notes, and MCP never leave the machine (no code or repository metadata sent, no telemetry, no LLM calls). Outbound HTTPS requests go only to GitHub (`bstcoc/kog`): (1) the automatic background update check made by the UI server (`GET /api/update`), disabled with `KOG_NO_UPDATE_CHECK=1`; (2) release downloads, only when the user explicitly runs `kog update` or clicks Update in the UI. `KOG_NO_UPDATE_CHECK` does not block an explicit `kog update`.
- **Git dependency**: Git-derived signals (churn, Diff Scope, diffs) require the `git` executable. Without git or a repository, KOG still scans files and scores size, indentation, Test Pairing, and Sensitive Zones (`git_available: false`, Diff Scope `none`).
- **No Docker required**: KOG is a local single-binary tool that reads the filesystem and `.git` directly.

### 3.3 HTTP API (Localhost Only)

| Endpoint | Purpose |
| --- | --- |
| `GET /api/snapshot?scope=auto\|working\|branch[&refresh=1]` | Full X-Ray + Review Radar payload. Cached in memory indefinitely per `(root, requested scope)`; `refresh=1` drops every cached scope for that root and rescans |
| `GET /api/diff?path=...&scope=...` | Unified diff for a single file (`400` on invalid path) |
| `GET /api/review/state` | List Review States (`[{path, reviewed}]`) |
| `POST /api/review/state` | Set Review State; body `{ "path": string, "reviewed": boolean }` (explicit value, not a toggle) |
| `GET /api/review/notes[?path=...]` | List Review Notes, optionally for one path |
| `POST /api/review/notes` | Add a note; body `{ "path": string, "line"?: number, "body": string }` → `201` |
| `DELETE /api/review/notes/:id` | Delete one note → `200 {deleted: true}` or `404 {deleted: false}` |
| `DELETE /api/review/notes[?path=...]` | Clear notes for `path`, or **all** notes when `path` is omitted → `{cleared: n}` |
| `GET /api/update` | Non-blocking update state; starts a background check of the `bstcoc/kog` latest release when due (6 h TTL after success, 15 min retry after failure). `status`: `disabled` (`KOG_NO_UPDATE_CHECK=1`), `checking`, `up-to-date`, `unavailable`, `available`, `installing`, `installed`, `restarting`, `error` |
| `POST /api/update/install` | Starts installing the available release after SHA-256 verification → `202`, or `409` when no installable update; requires the local UI `Origin` |
| `POST /api/update/restart` | After `installed`, restarts the server on the same port with `--no-open` → `202`, or `409` otherwise; requires the local UI `Origin`. The restarted process has a fresh, empty in-memory store (Review Notes and Review State are lost) |

`POST` / `DELETE` requests with a foreign `Origin` and requests with a foreign `Host` are rejected with `403`; bodies are limited to 1 MiB.

---

## 4. Engineering Standards & Anti-Slop Guardrails

This repository is engineered to stay small, fast, and healthy for both humans and AI agents:

- **Strict file size cap**: **≤ 300 lines per source file** (enforced by `tools/check-file-size.ts` in pre-commit and CI).
- **Enforced repo checks** (`bun run check`): file size, anti-slop rules such as no source comments (`tools/check-anti-slop.ts`), copied-block detection (`tools/check-duplication.ts`), version sync across manifests (`bun run release:check`), `oxlint`, `tsgo`, and `knip`. Unit tests run with `bun run test`; real-binary E2E with `bun run test:e2e`.
- **Mandatory modular decomposition**: UI split into reusable primitives (`packages/ui` on `shadcn/ui` + Radix) and small feature components (`apps/app/src/features/*`).
- **Tooling**: Bun (latest), Turborepo, TypeScript 7 (`tsgo`), `oxlint`, `knip` (zero dead files/exports/deps), `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test`, `gitleaks`.
- **Pinned versions**: `.node-version`, `.bun-version`, `.rust-version` / `rust-toolchain.toml`.
- **Pre-commit hooks**: run formatting, lint, `knip`, and anti-slop checks before every commit.
