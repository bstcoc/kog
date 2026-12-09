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
  KOG ranks every change by risk and maps your repo as a city.<br />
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

KOG scans your repository locally in milliseconds and maps every file into an interactive **3D Code City** (`Three.js` `InstancedMesh`), paired with a **Home** overview, a sortable **Table**, a **Hotspots** list, and a **Command Palette** (`Cmd+K`).

- **Districts** — directories
- **Footprint** — file size (LOC)
- **Height** — 90-day git churn
- **Color** — Risk Tier (`low` → `medium` → `high`) & active diff highlight

### Five deterministic Risk Signals

Works out of the box on TypeScript, Rust, Go, Python, Swift, and mixed monorepos — no language-specific AST parser required.

| # | Risk Signal | How it is measured |
| --- | --- | --- |
| `01` | **Git Churn** | Commit count touching the file over the last 90 days |
| `02` | **Size & Indentation** | Non-empty LOC + language-agnostic max and average indentation depth |
| `03` | **Diff Magnitude** | Lines added/deleted + rewrite ratio in the active **Diff Scope** |
| `04` | **Test Pairing** | Presence of a sibling or mirror test file and whether the diff updated it |
| `05` | **Sensitive Zones** | Configurable path patterns (`auth`, `security`, `migration`, `schema`, `payment`, `billing`, `.github/workflows`, manifests) |

---

## Review Radar

**Review the riskiest file first.**

When an AI coding agent edits 15 files in one turn, an alphabetical `git diff --stat` hides risk. **Review Radar** automatically detects the active **Diff Scope** (`working` tree if dirty, otherwise `branch` vs default branch) and ranks every changed file by **Risk Score** (`0..=100`) with exact, auditable reasons.

- Inspect syntax-highlighted unified diffs in a master-detail layout
- Navigate and track **Review State** from the keyboard (`J` / `K` / `R`)
- Leave inline or file-level **Review Notes** that connected AI agents pull live

---

## Built-in MCP server

**Your agents read the same map.**

Works with **Claude Code**, **Cursor**, **ChatGPT**, and **Antigravity** (with one-click onboarding right inside the UI). `kog mcp` exposes four deterministic tools over MCP `stdio` and bridges live **Review Notes** from any running local `kog` server:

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
| `kog_diff_radar` | Active Diff Scope ranked by Risk Score with Risk Tier, exact reasons, and Review State |
| `kog_xray` | Top repository Hotspots, filterable by directory prefix or Risk Signal |
| `kog_file_health` | Full Risk Signal breakdown, Review Notes, and unified diff for one file |
| `kog_review_notes` | List, delete, or clear human Review Notes left in Review Radar |

---

## Install

Prebuilt binaries for macOS (Apple Silicon, Intel) and Linux (x86_64, arm64), verified against the release `checksums.txt`:

```bash
curl -fsSL https://raw.githubusercontent.com/bstcoc/kog/main/install.sh | sh   # installs to ~/.local/bin (override with KOG_INSTALL_DIR)
kog update                                                                    # self-update to the latest release
```

When a newer release exists, the UI header shows an **Update** button that downloads, verifies, and installs it. Set `KOG_NO_UPDATE_CHECK=1` to disable the release check.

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

Place a `.kog.toml` at your repository root to customize churn window, ignored paths, or **Sensitive Zones**:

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

Monorepo layout: `crates/kog-core` · `crates/kog-cli` · `packages/ui` · `apps/app` · `apps/landing` · `apps/promo`.

```bash
bun run check                                            # file size <= 300 LOC, anti-slop, duplication, oxlint, tsgo, knip
bun run build                                            # build embedded React/Vite SPA & landing site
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
