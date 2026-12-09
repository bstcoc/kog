import { AGENT_LOGOS, Tooltip } from "@kog/ui";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";

type AgentOnboardPillProps = {
  repoRoot: string;
};

function buildSetupPrompt(repoRoot: string): string {
  const config = JSON.stringify(
    { mcpServers: { kog: { command: "kog", args: ["mcp", repoRoot] } } },
    null,
    2,
  );
  return [
    "Connect KOG to this project as an MCP server (stdio).",
    "",
    "Add this to your MCP configuration:",
    "",
    config,
    "",
    "Then, before reviewing or changing code:",
    "- call kog_diff_radar to get the changed files ranked by Risk Score;",
    "- call kog_file_health on any file you are about to edit;",
    "- call kog_review_notes to read the Review Notes I left in the KOG UI and address them;",
    "- call kog_xray to find repository Hotspots when planning refactors.",
  ].join("\n");
}

export function AgentOnboardPill({ repoRoot }: AgentOnboardPillProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyPrompt() {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(buildSetupPrompt(repoRoot));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="relative inline-flex items-center">
      <Tooltip content="Copies a setup prompt for your AI coding tool">
        <button
          type="button"
          onClick={() => void copyPrompt()}
          className="kog-btn kog-agent-pill relative inline-flex h-12 cursor-pointer items-center gap-6 overflow-hidden rounded-full border border-border bg-background pr-2 pl-5 text-[15px] font-medium text-foreground shadow-pill hover:border-black/15"
        >
          <span className="relative grid">
            <span
              className={`kog-swap col-start-1 row-start-1 ${copied ? "kog-swap-out" : ""}`}
            >
              Onboard your agent to KOG
            </span>
            <span
              aria-live="polite"
              className={`kog-swap col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 text-primary ${copied ? "" : "kog-swap-out"}`}
            >
              <Check className="h-4 w-4" />
              Prompt copied
            </span>
          </span>
          <span className="flex -space-x-2" aria-hidden="true">
            {AGENT_LOGOS.map(({ src }, index) => (
              <span
                key={src}
                className="kog-agent-logo inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-white shadow-hairline"
                style={{ "--i": index } as React.CSSProperties}
              >
                <img src={src} alt="" className="h-4.5 w-4.5" />
              </span>
            ))}
          </span>
        </button>
      </Tooltip>
    </div>
  );
}
