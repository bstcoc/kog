import { ALPHABETICAL_FILES, CHANGED_FILES } from "@kog/promo/src/lib/promo-data";

export const GITHUB_URL = "https://github.com/bstcoc/kog";

export const INSTALL_STEPS = [
  "git clone https://github.com/bstcoc/kog",
  "cd kog",
  "bun install && bun run build",
  "cargo install --path crates/kog-cli",
];

export type ChangedFile = (typeof CHANGED_FILES)[number];

export { ALPHABETICAL_FILES, CHANGED_FILES };

export const RISK_SIGNALS = [
  { name: "Git Churn", detail: "Commits touching the file over the last 90 days." },
  { name: "Size & Indentation", detail: "Non-empty LOC plus language-agnostic indentation depth." },
  { name: "Diff Magnitude", detail: "Lines added and deleted, and the rewrite ratio of the change." },
  { name: "Test Pairing", detail: "Whether a sibling test exists and whether the diff updated it." },
  { name: "Sensitive Zones", detail: "auth, migrations, schemas, payments, CI workflows, manifests." },
];

export const MCP_TOOLS = [
  { tool: "kog_diff_radar", purpose: "Changes ranked by Risk Score" },
  { tool: "kog_file_health", purpose: "Risk Signals, notes and diff for one file" },
  { tool: "kog_review_notes", purpose: "The Review Notes you left" },
  { tool: "kog_xray", purpose: "Repository Hotspots" },
];

