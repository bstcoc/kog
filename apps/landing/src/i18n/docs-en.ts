import type { DocsMessages } from "./docs-types";

export const docsEn: DocsMessages = {
  navLabel: "Documentation",
  onThisPage: "On this page",
  previous: "Previous",
  next: "Next",
  copySnippet: "Copy snippet",
  groups: {
    start: "Get Started",
    learn: "Learn",
    reference: "Reference",
  },
  titles: {
    "quick-start": "Quick Start",
    "review-radar": "Review Radar",
    "codebase-xray": "Codebase X-Ray",
    "risk-signals": "Risk Signals",
    "mcp-server": "MCP Server",
    configuration: "Configuration",
  },
  leads: {
    "quick-start": "Install KOG with one command, then inspect any local git repository in seconds.",
    "review-radar": "Rank every file in the active Diff Scope by Risk Score so you review the riskiest edits first.",
    "codebase-xray": "Explore repository-wide health in 3D Code City or the ranked Hotspots list.",
    "risk-signals": "Five deterministic, language-agnostic signals summed into a 0–100 Risk Score with auditable reasons.",
    "mcp-server": "Expose Risk Scores, Hotspots, and live human Review Notes to AI coding agents over MCP stdio.",
    configuration: "Customize churn lookback, ignored paths, and Sensitive Zones with an optional .kog.toml file.",
  },
  columns: {
    command: "Command",
    behavior: "Behavior",
    defaults: "Defaults",
    visual: "Visual channel",
    meaning: "Metric",
    signal: "Risk Signal",
    maxPoints: "Max pts",
    thresholds: "Scoring thresholds",
    tier: "Risk Tier",
    range: "Risk Score",
    tool: "Tool",
    parameters: "Parameters",
    purpose: "Purpose",
    key: "Key",
    type: "Type",
    defaultVal: "Default",
    description: "Description",
  },
  cliDescriptions: [
    "Serve the current directory on 127.0.0.1 with an OS-assigned port and open the browser; the repository is scanned on the first snapshot request for each requested Diff Scope.",
    "Serve a repository and print the local loopback URL without launching a browser.",
    "Bind the embedded web UI to a specific loopback port on 127.0.0.1.",
    "Start the JSON-RPC MCP server over stdio for AI coding agents; the three analysis tools rescan the repository on each call.",
    "Explicitly download the latest GitHub Release for this platform, verify its SHA-256, and replace the binary in place. Running kog servers keep the old version until restarted.",
  ],
  shortcutDescriptions: [
    "Move selection to the next ranked file in Review Radar.",
    "Move selection to the previous ranked file in Review Radar.",
    "Toggle Review State (reviewed / unreviewed) on the selected file.",
  ],
  xrayDescriptions: [
    "Directory grouping (up to two path segments, e.g. crates/kog-core) rendered as a city block.",
    "Non-empty lines of code (LOC), square-root scaled and clamped to a minimum and maximum width.",
    "Logarithmic commit count over the churn window (default 90 days) plus a Risk Score term, capped.",
    "Continuous Risk Score color ramp (low, medium, high) with a highlighted roof on files changed in the active Diff Scope.",
  ],
  mcpToolDescriptions: [
    "Returns changed files in the active Diff Scope ranked by Risk Score, Risk Tier, available reasons, signals, and Review State.",
    "Returns the risk-ranked repository snapshot (always scanned with auto scope), filtered by directory prefix. signal: churn keeps churned files and sorts by churn; size and indent reorder by LOC or max indentation; sensitive and untested filter.",
    "Returns the full Risk Signal breakdown, Risk Score, Risk Tier, Review State, Review Notes, and unified diff for one file.",
    "Lists notes (optionally for one path), deletes one note by ID, or clears notes (all, or only for a path), bridged live from a running kog UI for the same repository.",
  ],
  configDescriptions: [
    "Git history lookback window in days used to compute Git Churn (reason strings currently still say 90d).",
    "Additional repository-relative paths skipped during scanning, matched as a path prefix or a nested directory segment at any depth.",
    "Extra lowercase path substrings flagged as Sensitive Zones.",
    "When true, replaces the 16 built-in Sensitive Zone patterns instead of appending.",
  ],
  pages: {
    "quick-start": [
      {
        id: "install",
        heading: "Install",
        body: "Install the prebuilt single binary for macOS (Apple Silicon, Intel) or Linux (x86_64, arm64), verified against the release checksums.txt. By default it installs to ~/.local/bin (override with KOG_INSTALL_DIR); pin a release with KOG_VERSION set to a tag including its v prefix (for example KOG_VERSION=v0.2.3). If the installer says the directory is not on your PATH, add it to your shell profile. When the UI shows Update, it downloads, verifies, and installs the release, then shows Restart KOG: the server relaunches on the same port and the page reloads automatically. kog update in a terminal replaces the binary but does not restart running servers.",
        note: "Scanning runs 100% locally: zero code or repository metadata sent anywhere, zero LLM calls, and zero writes inside the scanned repository (a temporary bridge session file lives in a private temp directory outside it). Outbound requests go only to GitHub Releases: an automatic update check while the UI runs (KOG_NO_UPDATE_CHECK=1 disables it), and a binary download only when you run kog update or click Update. Restarting kog starts a fresh in-memory store, so pending Review Notes and Review State are lost.",
      },
      {
        id: "build-from-source",
        heading: "Build from source",
        body: "Prefer compiling locally? KOG ships as a single Rust binary with the web UI embedded at build time. You need Bun and a stable Rust toolchain.",
      },
      {
        id: "cli",
        heading: "CLI commands & flags",
        body: "Run kog in any git repository to open the local loopback UI, or pass flags for headless runs and fixed ports.",
      },
    ],
    "review-radar": [
      {
        id: "diff-scope",
        heading: "Diff Scope & Risk ranking",
        body: "In auto mode Review Radar selects the working Diff Scope (staged, unstaged, and untracked changes against HEAD) when your tree is dirty, otherwise the branch Diff Scope (current branch vs its merge base with the default branch). When neither applies, for example on a clean default branch, the resolved scope is none and no files are listed as changed. You can request working or branch explicitly at any time; branch also resolves to none without a merge base.",
        note: "Every scanned changed file displays its Risk Score, Risk Tier, and the reasons behind it. Two small contributions currently add points without a reason: +3 for 120–249 LOC and +2 for diffs of 1–24 lines.",
      },
      {
        id: "shortcuts",
        heading: "Keyboard workflow",
        body: "Triage diffs without leaving the keyboard. Review State is stored by file path in the server's memory, so it carries across Diff Scope switches and rescans, and resets when kog restarts.",
      },
      {
        id: "review-notes",
        heading: "Review Notes",
        body: "Attach a file-level Review Note, or a line note on any added or context line (anchored to its new-side line number); deleted lines and deleted files accept file-level notes only. Notes stay in the running server's memory, are listed in the Review Notes section, and are bridged live to MCP agents connected to the same repository.",
      },
    ],
    "codebase-xray": [
      {
        id: "code-city",
        heading: "3D Code City",
        body: "Codebase X-Ray maps every scanned file into an interactive Three.js InstancedMesh city. Scanned files are non-ignored text files under the root, including eligible untracked files; .gitignore and scan.ignore paths and detected binaries are skipped, text metrics read at most 4 MiB per file, and files deleted in the active Diff Scope appear with zero size.",
      },
      {
        id: "views",
        heading: "Hotspots & Command Palette",
        body: "Switch to the Hotspots list for exact numbers: up to 30 files with a Risk Score of at least 30, or with churn of at least 2 and at least 120 LOC, sorted by Risk Score. Home shows the top 4 files of the ranked snapshot. Use the District filter to focus a District, or press Cmd+K / Ctrl+K for the Command Palette: navigation, Diff Scope, and rescan actions plus up to 14 matching files.",
      },
    ],
    "risk-signals": [
      {
        id: "signals",
        heading: "Five deterministic signals",
        body: "KOG computes five language-agnostic Risk Signals per file without AST parsers or LLMs. Points are summed and capped at 100. LOC counts non-empty lines; only max indentation depth is scored (average depth is reported). The rewrite bonus needs a modified file with LOC above 0, at least 20 changed lines, and changes covering at least 60% of its LOC. Test Pairing applies only to recognized source extensions (rs, ts, tsx, js, jsx, mjs, cjs, py, go, swift, kt, java, rb, php, c, cpp, h, cs, ex, scala, dart, zig, lua, sh and similar) that are not tests; tests are files under test, tests, __tests__, spec, or specs folders, or named *.test.*, *.spec.*, *_test, *_spec, test_*, or *Test / *Tests / *Spec. KOG looks for sibling tests first, then falls back to any repository test whose filename stem matches, so same-named files in different folders can share one test. Unchanged files score 6 only with no paired test and churn of at least 4 or at least 120 LOC.",
        note: "Two contributions currently add points without a reason string: +3 for 120–249 LOC and +2 for diffs of 1–24 changed lines. Churn reasons always read \"in 90d\", even with a custom churn_days.",
      },
      {
        id: "tiers",
        heading: "Risk Tiers",
        body: "Each Risk Score maps to a human-readable Risk Tier for fast review triage.",
      },
      {
        id: "sensitive-defaults",
        heading: "Built-in Sensitive Zones",
        body: "Any file path containing one or more of these 16 default patterns receives Sensitive Zone points. Extend or replace this list in .kog.toml.",
      },
    ],
    "mcp-server": [
      {
        id: "setup",
        heading: "Connect your AI coding agent",
        body: "Add KOG as a stdio MCP server in any MCP client, such as Claude Code, Cursor, Codex, or Antigravity. In the KOG UI, Onboard your agent to KOG copies a setup prompt (this configuration plus usage instructions) to paste into your agent; it does not change client settings for you.",
        note: "The three analysis tools in kog mcp rescan the repository on every call (kog_review_notes does not rescan), while the UI serves a cached snapshot until you rescan. kog_xray always uses auto scope, whereas the UI uses the Diff Scope you selected. Scores can differ when the repository changed since the last UI scan or when scopes differ.",
      },
      {
        id: "tools",
        heading: "Tool reference",
        body: "kog mcp exposes four deterministic tools over JSON-RPC stdio: three read-only analysis tools and kog_review_notes, which also deletes or clears notes.",
      },
      {
        id: "live-bridge",
        heading: "Live UI bridge",
        body: "A running kog UI registers its loopback port in a session file keyed by the canonical repository root, stored in a user-private temp directory (0700 on Unix) outside your repository and removed on graceful exit (best-effort, so abrupt termination can leave a stale file). kog mcp started for the same canonical root reads Review State and lists, deletes, or clears Review Notes through that UI over 127.0.0.1. Without a matching running UI, it falls back to its own in-process store, which the UI does not see.",
      },
    ],
    configuration: [
      {
        id: "file",
        heading: "Optional .kog.toml",
        body: "Place a .kog.toml file at your repository root to tune churn history, ignore generated directories, or customize Sensitive Zones. Every key is optional. scan.ignore entries match a path prefix or any nested directory segment, so generated also skips packages/app/generated.",
      },
      {
        id: "schema",
        heading: "Schema & defaults",
        body: "All path patterns are normalized to lowercase forward slashes before matching.",
      },
    ],
  },
};
