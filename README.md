<p align="center">
  <a href="https://github.com/bstcoc/kog">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/logo.svg" />
      <img src="./assets/logo.svg" width="160" alt="KOG" />
    </picture>
  </a>
</p>

<h1 align="center">Know what's risky before you merge.</h1>

<p align="center">
  KOG ranks every scanned change by risk and maps your repo as a city.<br />
  <strong>Local, deterministic, one binary.</strong> Zero LLMs. Nothing written to your repo.
</p>

<p align="center">
  <a href="#codebase-x-ray">Codebase X-Ray</a> ·
  <a href="#review-radar">Review Radar</a> ·
  <a href="#built-in-mcp-server">MCP Server</a> ·
  <a href="#install">Install</a> ·
  <a href="./docs/design/v2-design.md">Design</a> ·
  <a href="./GLOSSARY.md">Glossary</a>
</p>

<br />

## Codebase X-Ray

**Your whole repo, as a city.**

KOG scans your repository locally and maps every scanned file into an interactive **3D Code City** (`Three.js` `InstancedMesh`), paired with a **Home** overview, a ranked **Hotspots** list, and a **Command Palette** (`Cmd+K` / `Ctrl+K`) for navigation, Diff Scope, rescan, and file search.

- **Districts** — directories (up to two path segments)
- **Footprint** — file size (non-empty LOC), clamped to a min/max width
- **Height** — logarithmic git churn plus a Risk Score term
- **Color** — continuous Risk Score ramp (`low` → `medium` → `high`) & active diff roof highlight

Scanned files are the non-ignored text files under the root, including eligible untracked files; `.gitignore`d paths, `.kog.toml` `scan.ignore` paths, and detected binary files are skipped, text metrics read at most the first 4 MiB of each file, and files deleted in the active Diff Scope appear with zero size. Git-derived signals require the `git` executable; without it, KOG falls back to size, indentation, Test Pairing, and Sensitive Zones.

### Five deterministic Risk Signals

Works out of the box on TypeScript, Rust, Go, Python, Swift, and mixed monorepos — no language-specific AST parser required.

| # | Risk Signal | How it is measured |
| --- | --- | --- |
| `01` | **Git Churn** | Commit count touching the file over the churn window (default 90 days) |
| `02` | **Size & Indentation** | Non-empty LOC + max indentation depth (average depth is reported, not scored) |
| `03` | **Diff Magnitude** | Lines added/deleted + rewrite bonus in the active **Diff Scope** |
| `04` | **Test Pairing** | Filename-based paired test for recognized source files, and whether the diff updated it |
| `05` | **Sensitive Zones** | Configurable path patterns (`auth`, `security`, `migration`, `schema`, `payment`, `billing`, `.github/workflows`, manifests) |

---

## Review Radar

**Review the riskiest file first.**

When an AI coding agent edits 15 files in one turn, an alphabetical `git diff --stat` hides risk. **Review Radar** automatically detects the active **Diff Scope** (`working` tree, including untracked files, if dirty; otherwise `branch` vs its merge base with the default branch; `none` when neither applies) and ranks every scanned changed file by **Risk Score** (`0..=100`) with auditable reasons.

- Inspect syntax-highlighted unified diffs in a master-detail layout
- Navigate and track **Review State** from the keyboard (`J` / `K` / `R`)
- Leave inline or file-level **Review Notes** that connected AI agents pull live

Review State and Review Notes live in the memory of the running `kog` server: they survive Diff Scope switches and rescans, but are lost when the server stops or restarts.

---

## Built-in MCP server

**Your agents read the same map.**

Works with any stdio MCP client, such as **Claude Code**, **Cursor**, **Codex**, and **Antigravity**. The **Onboard your agent to KOG** button in the UI copies a setup prompt (MCP config + usage instructions) to paste into your agent; it does not edit client configuration for you. `kog mcp` exposes four deterministic tools over MCP `stdio`:

```json
{
  "mcpServers": {
    "kog": {
      "command": "kog",
      "args": ["mcp", "/path/to/your-project"]
    }
  }
}
```

| Tool | Purpose |
| --- | --- |
| `kog_diff_radar` | Active Diff Scope ranked by Risk Score with Risk Tier, available reasons, and Review State |
| `kog_xray` | Risk-ranked repository snapshot (always `auto` scope), filterable by directory prefix; `signal` = `churn` (filter + sort), `size` / `indent` (reorder), `sensitive` / `untested` (filter) |
| `kog_file_health` | Full Risk Signal breakdown, Review Notes, and unified diff for one file |
| `kog_review_notes` | List (optionally by path), delete by ID, or clear (all, or by path) human Review Notes |

**Live bridge**: a running `kog` UI registers its port in a session file keyed by the canonical repository root (user-private temp directory, `0700` on Unix). `kog mcp` pointed at the same canonical root reads Review State and lists, deletes, or clears Review Notes through that UI; otherwise it falls back to its own in-process store, which the UI does not see. The three analysis tools rescan on every call (`kog_review_notes` reads or mutates notes without rescanning), so scores can differ from a cached UI snapshot or from a different UI Diff Scope.

---

## Install

Prebuilt binaries for macOS (Apple Silicon, Intel) and Linux (x86_64, arm64), verified against the release `checksums.txt`:

```bash
curl -fsSL https://raw.githubusercontent.com/bstcoc/kog/main/install.sh | sh   # installs to ~/.local/bin (override with KOG_INSTALL_DIR)
curl -fsSL https://raw.githubusercontent.com/bstcoc/kog/main/install.sh | KOG_VERSION=v0.2.3 sh   # pin a release tag (keep the v prefix)
kog update                                                                    # self-update to the latest release
```

If the installer prints `Add ~/.local/bin to your PATH to run kog.`, add the install directory to your shell `PATH` (for example `export PATH="$HOME/.local/bin:$PATH"` in `~/.zshrc` or `~/.bashrc`).

**Updates**: while the UI is open, the server automatically checks GitHub Releases in the background (every 6 h; set `KOG_NO_UPDATE_CHECK=1` to disable it). Downloads only happen on explicit action: running `kog update`, or clicking **Update** in the UI header, which downloads, verifies, and installs the release, then shows **Restart KOG**. Clicking it restarts the server on the same port and the page reloads automatically. `kog update` from a terminal does not restart running servers; restart them yourself. Restarting starts a fresh in-memory store, so unresolved Review Notes and Review State are lost.

### Build from source

Requires [Bun](https://bun.sh) and [Rust](https://rustup.rs) (`stable`).

```bash
git clone https://github.com/bstcoc/kog
cd kog
bun install
bun run build
cargo install --path crates/kog-cli
```

### Run

```bash
cd ~/your-project
kog                         # scans ".", binds 127.0.0.1:0, opens browser
kog ~/other-repo --no-open  # prints URL without opening browser
kog . --port 4173           # bind a specific loopback port
```

### Optional `.kog.toml`

Place a `.kog.toml` at your repository root to customize churn window, ignored paths (matched as a path prefix or any nested directory segment), or **Sensitive Zones**:

```toml
[scan]
churn_days = 90
ignore = ["vendor", "generated"]

[sensitive_zones]
patterns = ["checkout", "ledger"]
replace = false
```

---

## Development

Monorepo layout: `crates/kog-core` · `crates/kog-cli` · `packages/ui` · `packages/demo` · `apps/app` · `apps/landing` · `apps/promo`.

```bash
bun run check                                            # file size <= 300 LOC, anti-slop, duplication, version sync, oxlint, tsgo, knip
bun run build                                            # build embedded React/Vite SPA & landing site
bun run test                                             # bun unit tests (packages, apps, tools)
cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
cargo build --bin kog && bun run test:e2e                # real-binary Playwright E2E suite
```

Contributions welcome — see [`.github/CONTRIBUTING.md`](.github/CONTRIBUTING.md), [`AGENTS.md`](AGENTS.md), [`ROADMAP.md`](ROADMAP.md), and [`docs/adr/`](docs/adr/).

<br />

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/skyline-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/skyline-light.svg" />
    <img src="./assets/skyline-light.svg" width="100%" alt="KOG Code City risk skyline" />
  </picture>
</p>

<p align="center">
  Dual-licensed under <a href="./LICENSE-MIT">MIT</a> or <a href="./LICENSE-APACHE">Apache 2.0</a>.
</p>
