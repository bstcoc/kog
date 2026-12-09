<p align="center">
  <a href="https://github.com/bstcoc/kog">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/logo.svg" />
      <img src="./assets/logo.svg" width="160" alt="KOG logo" />
    </picture>
  </a>
</p>

<h2 align="center">KOG — Review Radar & Codebase X-Ray</h2>

<p align="center">
  <strong>See what is heating up in your repository and what is risky in the changes you or your AI agents just made.</strong>
</p>

<p align="center">
  <a href="./docs/design/v2-design.md">Design</a> ·
  <a href="./GLOSSARY.md">Glossary</a> ·
  <a href="./ROADMAP.md">Roadmap</a> ·
  <a href="./docs/adr/">ADRs</a>
</p>

---

## Why KOG v2

When an AI coding agent touches 15 files in a single turn, a flat alphabetical `git diff` hides risk. KOG scans your repository locally in milliseconds—**100% deterministic, zero LLMs, language-agnostic**—and ships as a **single Rust binary** with an embedded UI and a built-in MCP server. Nothing is ever written into the scanned repository.

### Two unified views

1. **Review Radar** *(diff-first)* — Automatically detects the active **Diff Scope** (`working` tree if dirty, otherwise current `branch` vs default branch). Ranks changed files by **Risk Score** (`0..=100`, `high` / `medium` / `low`) with exact, auditable reasons. Inspect unified diffs, toggle **Review State** (`J`/`K`/`R`), and leave inline or file **Review Notes** that AI agents pull live via MCP.
2. **Codebase X-Ray** *(repo-wide)* — Maps the entire repository as an interactive **3D Code City** (`Three.js` `InstancedMesh`) alongside a sortable table:
   - **Districts** = directories
   - **Footprint** = file size (LOC)
   - **Height** = 90-day git churn
   - **Colour** = Risk Tier & active diff highlight

---

## Deterministic Risk Signals

Works out of the box on TypeScript, Rust, Go, Python, Swift, and mixed monorepos—no language-specific AST parser required.

| # | Risk Signal | How it is measured |
| --- | --- | --- |
| 1 | **Git Churn** | Commit count touching the file over the last 90 days |
| 2 | **Size & Indentation** | Non-empty LOC + language-agnostic max/average indentation depth |
| 3 | **Diff Magnitude** | Lines added/deleted + rewrite ratio in the active Diff Scope |
| 4 | **Test Pairing** | Presence of a sibling/mirror test file and whether the diff updated it |
| 5 | **Sensitive Zones** | Configurable path patterns (`auth`, `security`, `migration`, `schema`, `payment`, `billing`, `.github/workflows`, manifests, etc.) |

---

## Quick Start

### Build & install from source

Requires [Bun](https://bun.sh) and [Rust](https://rustup.rs) (`stable`).

```bash
git clone https://github.com/bstcoc/kog
cd kog
bun install
bun run build
cargo install --path crates/kog-cli
```

### Run the local UI

```bash
cd ~/your-project
kog                         # scans ".", binds 127.0.0.1:0, opens browser
kog ~/other-repo --no-open  # prints URL without opening browser
kog . --port 4173           # bind a specific loopback port
```

### Connect an AI agent via MCP (`stdio`)

KOG exposes four deterministic tools over MCP `stdio` and bridges live **Review Notes** from any running local `kog` UI server:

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

## Optional `.kog.toml`

Place a `.kog.toml` at your repository root to customize churn window, ignored paths, or Sensitive Zones:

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

```bash
bun run check                                            # file size <= 300 LOC, anti-slop, oxlint, tsgo, knip
bun run build                                            # build embedded React/Vite SPA
cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
cargo build --bin kog && bun run test:e2e                # real-binary Playwright E2E suite (e2e.com)
```

Contributions welcome — see [`.github/CONTRIBUTING.md`](.github/CONTRIBUTING.md) and [`AGENTS.md`](AGENTS.md).

## License

Dual-licensed under [MIT](LICENSE-MIT) or [Apache 2.0](LICENSE-APACHE), at your option.
