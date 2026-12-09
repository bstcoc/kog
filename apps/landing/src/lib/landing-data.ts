import { ALPHABETICAL_FILES, CHANGED_FILES } from "@kog/demo";

export const GITHUB_URL = "https://github.com/bstcoc/kog";

export const INSTALL_STEPS = ["curl -fsSL https://raw.githubusercontent.com/bstcoc/kog/main/install.sh | sh"];

export const BUILD_FROM_SOURCE_STEPS = [
  "git clone https://github.com/bstcoc/kog",
  "cd kog",
  "bun install && bun run build",
  "cargo install --path crates/kog-cli",
];

export type ChangedFile = (typeof CHANGED_FILES)[number];

export { ALPHABETICAL_FILES, CHANGED_FILES };

export const MCP_TOOLS = ["kog_diff_radar", "kog_file_health", "kog_review_notes", "kog_xray"];

