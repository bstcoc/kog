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
    "Scan the current directory, bind 127.0.0.1 on an OS-assigned port, and open the browser.",
    "Scan a repository and print the local loopback URL without launching a browser.",
    "Bind the embedded web UI to a specific loopback port on 127.0.0.1.",
    "Start the JSON-RPC MCP server over stdio for AI coding agents.",
    "Download the latest GitHub Release for this platform, verify its SHA-256, and replace the binary in place.",
  ],
  shortcutDescriptions: [
    "Move selection to the next ranked file in Review Radar.",
    "Move selection to the previous ranked file in Review Radar.",
    "Toggle Review State (reviewed / unreviewed) on the selected file.",
  ],
  xrayDescriptions: [
    "Directory grouping (up to two path segments, e.g. crates/kog-core) rendered as a city block.",
    "File size measured as non-empty lines of code (LOC).",
    "Commit count touching the file during the configured churn window (default 90 days).",
    "Risk Tier color ramp (low, medium, high) with an active diff highlight on modified roofs.",
  ],
  mcpToolDescriptions: [
    "Returns changed files in the active Diff Scope ranked by Risk Score, Risk Tier, exact reasons, signals, and Review State.",
    "Returns top repository Hotspots ranked by Risk Score, filterable by directory prefix or dominant Risk Signal.",
    "Returns the full Risk Signal breakdown, Risk Score, Risk Tier, Review State, Review Notes, and unified diff for one file.",
    "Lists, deletes, or clears human Review Notes left in Review Radar, bridged live from any running kog UI.",
  ],
  configDescriptions: [
    "Git history lookback window in days used to compute Git Churn.",
    "Additional repository-relative path prefixes skipped during scanning.",
    "Extra lowercase path substrings flagged as Sensitive Zones.",
    "When true, replaces the 16 built-in Sensitive Zone patterns instead of appending.",
  ],
  pages: {
    "quick-start": [
      {
        id: "install",
        heading: "Install",
        body: "Install the prebuilt single binary for macOS (Apple Silicon, Intel) or Linux (x86_64, arm64), verified against the release checksums.txt. By default it installs to ~/.local/bin (override with KOG_INSTALL_DIR) and self-updates with kog update.",
        note: "Scanning runs 100% locally: zero code or repository metadata sent anywhere, zero LLM calls, and zero writes inside the scanned repository. The only outbound call is an optional GitHub Releases update check (KOG_NO_UPDATE_CHECK=1 disables it).",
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
        body: "Review Radar automatically selects the working Diff Scope (staged + unstaged edits) when your tree is dirty, and falls back to the branch Diff Scope (current branch vs default branch) when clean. You can switch scopes at any time in the UI.",
        note: "Every changed file displays its Risk Score, Risk Tier, and the exact auditable reasons that pushed the score up.",
      },
      {
        id: "shortcuts",
        heading: "Keyboard workflow",
        body: "Triage diffs without leaving the keyboard. Review Radar tracks per-file Review State in memory during your session.",
      },
      {
        id: "review-notes",
        heading: "Review Notes",
        body: "Attach file-level or line-level Review Notes while inspecting a diff. Notes stay in local memory and are bridged live to any connected MCP agent so it can address your feedback directly.",
      },
    ],
    "codebase-xray": [
      {
        id: "code-city",
        heading: "3D Code City",
        body: "Codebase X-Ray maps every tracked file into an interactive Three.js InstancedMesh city so structural Hotspots stand out immediately alongside active edits.",
      },
      {
        id: "views",
        heading: "Hotspots & Command Palette",
        body: "Switch from 3D Code City to the ranked Hotspots list whenever you want exact numbers. Filter by District or press Cmd+K to open the Command Palette and jump straight to any file or District.",
      },
    ],
    "risk-signals": [
      {
        id: "signals",
        heading: "Five deterministic signals",
        body: "KOG computes five language-agnostic Risk Signals per file without AST parsers or LLMs. Points are summed and capped at 100.",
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
        body: "Add KOG as a stdio MCP server in Claude Code, Cursor, Codex, or Antigravity so your agent reads the exact same Risk Scores and Review Notes as you.",
      },
      {
        id: "tools",
        heading: "Tool reference",
        body: "kog mcp exposes four deterministic read/acknowledge tools over JSON-RPC stdio.",
      },
      {
        id: "live-bridge",
        heading: "Live UI bridge",
        body: "When the local kog UI is running for the same repository, it registers its loopback port in a user-private temp session file (0700 permissions). kog mcp automatically bridges Review Notes and Review State over 127.0.0.1 without writing anything into your repo.",
      },
    ],
    configuration: [
      {
        id: "file",
        heading: "Optional .kog.toml",
        body: "Place a .kog.toml file at your repository root to tune churn history, ignore generated directories, or customize Sensitive Zones. Every key is optional.",
      },
      {
        id: "schema",
        heading: "Schema & defaults",
        body: "All path patterns are normalized to lowercase forward slashes before matching.",
      },
    ],
  },
};
