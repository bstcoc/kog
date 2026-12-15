import type { DocsSlug } from "../lib/router";

export type DocsGroupId = "start" | "learn" | "reference";

type DocsNavItem = {
  slug: DocsSlug;
  group: DocsGroupId;
};

export const DOCS_NAV: DocsNavItem[] = [
  { slug: "quick-start", group: "start" },
  { slug: "review-radar", group: "learn" },
  { slug: "codebase-xray", group: "learn" },
  { slug: "risk-signals", group: "learn" },
  { slug: "mcp-server", group: "reference" },
  { slug: "configuration", group: "reference" },
];

export const CLI_COMMANDS = [
  { command: "kog", defaultVal: "root = ., port = 0" },
  { command: "kog <path> --no-open", defaultVal: "no browser launch" },
  { command: "kog <path> --port <u16>", defaultVal: "127.0.0.1:<port>" },
  { command: "kog mcp [path]", defaultVal: "MCP stdio (root = .)" },
  { command: "kog update", defaultVal: "GitHub Releases" },
] as const;

export const RADAR_SHORTCUTS = [
  { keys: ["J"], id: "next" },
  { keys: ["K"], id: "prev" },
  { keys: ["R"], id: "review" },
] as const;

export const XRAY_MAPPING = [
  { visual: "District", metric: "Directory (<= 2 segments)" },
  { visual: "Footprint", metric: "Non-empty LOC (clamped)" },
  { visual: "Height", metric: "log(churn) + Risk Score" },
  { visual: "Color", metric: "Risk Score ramp + diff roof" },
] as const;

export const SIGNAL_WEIGHTS = [
  { name: "Git Churn", max: "25", thresholds: ">= 15: 25 · >= 8: 18 · >= 4: 10 · >= 2: 4" },
  { name: "Size & Indentation", max: "20", thresholds: "LOC >= 500: 12 / >= 250: 7 / >= 120: 3 (no reason) · Max indent >= 8: 8 / >= 5: 4" },
  { name: "Diff Magnitude", max: "25", thresholds: ">= 200: 20 · >= 80: 13 · >= 25: 6 · >= 1: 2 (no reason) · Rewrite (modified, >= 20 lines, >= 60% of LOC): +5" },
  { name: "Test Pairing", max: "15", thresholds: "Added or modified, no paired test: 15 · Added or modified, paired test untouched: 12 · Unchanged, no paired test, churn >= 4 or LOC >= 120: 6 · Deleted: 0" },
  { name: "Sensitive Zones", max: "20", thresholds: "1 match: 14 · 2+ matches: 20" },
] as const;

export const RISK_TIERS = [
  { tier: "high" as const, range: "60 - 100", sampleScore: 75 },
  { tier: "medium" as const, range: "30 - 59", sampleScore: 45 },
  { tier: "low" as const, range: "0 - 29", sampleScore: 15 },
] as const;

export const DEFAULT_SENSITIVE_ZONES = [
  "auth",
  "security",
  "migration",
  "schema",
  "payment",
  "billing",
  ".github/workflows",
  "cargo.toml",
  "package.json",
  "dockerfile",
  "docker-compose",
  ".env",
  "crypto",
  "secret",
  "rbac",
  "iam",
] as const;

export const MCP_CONFIG_LINES = [
  "{",
  '  "mcpServers": {',
  '    "kog": {',
  '      "command": "kog",',
  '      "args": ["mcp", "/path/to/your-project"]',
  "    }",
  "  }",
  "}",
];

export const MCP_TOOLS_SPEC = [
  { name: "kog_diff_radar", params: 'scope?: "auto" | "working" | "branch", limit?: 1..200 (50)' },
  { name: "kog_xray", params: 'dir?: string, signal?: "churn" | "size" | "indent" | "sensitive" | "untested", limit?: 1..200 (30)' },
  { name: "kog_file_health", params: 'path: string, scope?: "auto" | "working" | "branch"' },
  { name: "kog_review_notes", params: 'action?: "list" | "delete" | "clear", path?: string, id?: string' },
] as const;

export const KOG_TOML_LINES = [
  "[scan]",
  "churn_days = 90",
  'ignore = ["vendor", "generated"]',
  "",
  "[sensitive_zones]",
  'patterns = ["checkout", "ledger"]',
  "replace = false",
];

export const KOG_TOML_SCHEMA = [
  { key: "scan.churn_days", type: "u32", defaultVal: "90 (min 1)" },
  { key: "scan.ignore", type: "string[]", defaultVal: "[]" },
  { key: "sensitive_zones.patterns", type: "string[]", defaultVal: "[]" },
  { key: "sensitive_zones.replace", type: "bool", defaultVal: "false" },
] as const;
