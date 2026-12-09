import { AGENT_LOGO_SRC } from "@kog/ui";
import { CircleCheck } from "lucide-react";
import { Img } from "remotion";
import { pop, rise } from "../lib/motion";

const CALLS = [
  { tool: "kog_diff_radar", result: "8 changed files ranked · 3 high" },
  { tool: "kog_file_health", result: "src/auth/session-store.ts · 87 high" },
  { tool: "kog_review_notes", result: "1 open note on line 45" },
  { tool: "kog_xray", result: "5 hotspots in src/auth, src/payments" },
];

export function AgentSession({ frame, start }: { frame: number; start: number }) {
  return (
    <div
      className="flex w-[680px] flex-col gap-4 rounded-[22px] border border-hairline bg-background p-7 shadow-popover"
      style={pop(frame, start)}
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background">
          <Img src={AGENT_LOGO_SRC.claude} className="h-5 w-5" />
        </span>
        <span className="text-[20px] font-medium text-foreground">Your agent</span>
        <span className="ml-auto rounded-lg bg-primary/10 px-3 py-1 text-[15px] font-medium text-primary">MCP · stdio</span>
      </div>
      <p className="m-0 text-[19px] leading-snug text-muted-foreground" style={rise(frame, start + 12, 10, 30)}>
        Before editing, check what is risky and read my Review Notes.
      </p>
      {CALLS.map((call, index) => (
        <div
          key={call.tool}
          className="flex items-center gap-4 rounded-xl border border-border bg-sidebar px-4 py-3"
          style={rise(frame, start + 34 + index * 16, 10, 30)}
        >
          <CircleCheck className="h-5 w-5 shrink-0 text-risk-low" />
          <span className="text-[18px] font-medium text-foreground">{call.tool}</span>
          <span className="ml-auto text-[16px] text-muted-foreground">{call.result}</span>
        </div>
      ))}
    </div>
  );
}
