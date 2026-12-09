import antigravity from "./assets/agents/antigravity.png";
import chatgpt from "./assets/agents/chatgpt.svg";
import claude from "./assets/agents/claude.svg";
import cursor from "./assets/agents/cursor.svg";

export const AGENT_LOGO_SRC = { claude, chatgpt, cursor, antigravity } as const;

export const AGENT_LOGOS: readonly { name: string; src: string }[] = [
  { name: "Claude Code", src: claude },
  { name: "Codex", src: chatgpt },
  { name: "Cursor", src: cursor },
  { name: "Antigravity", src: antigravity },
];
