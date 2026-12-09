import { Check } from "lucide-react";
import { MCP_TOOLS } from "../lib/landing-data";

export function AgentSession() {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-hairline bg-background p-4 shadow-popover sm:p-5">
      <div className="flex items-center gap-2.5">
        <span className="text-[14px] font-medium text-foreground">Your agent</span>
        <span className="ml-auto rounded-md bg-primary/10 px-2 py-0.5 text-[12px] font-medium text-primary">
          MCP · stdio
        </span>
      </div>
      <p className="m-0 text-[13.5px] leading-snug text-muted-foreground">
        Before editing, check what is risky and read my Review Notes.
      </p>
      {MCP_TOOLS.map((call) => (
        <div key={call.tool} className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-sidebar px-3 py-2.5">
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-risk-low">
            <Check className="size-2.5 text-background" strokeWidth={3.5} />
          </span>
          <span className="text-[13px] font-medium text-foreground">{call.tool}</span>
          <span className="ml-auto hidden truncate text-[12px] text-muted-foreground sm:block">{call.purpose}</span>
        </div>
      ))}
    </div>
  );
}
