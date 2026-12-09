import { RiskBadge } from "@kog/ui";
import { MessageSquare } from "lucide-react";
import { mix, pop, progress, rise } from "../lib/motion";
import { SELECT_AT } from "./radar-list";

const REASONS = [
  { label: "Sensitive zone: auth", dot: "bg-risk-high" },
  { label: "No paired test updated", dot: "bg-risk-high" },
  { label: "Rewrite ratio 0.43", dot: "bg-risk-medium" },
  { label: "24 commits in 90 days", dot: "bg-risk-medium" },
];

type DiffLine = { kind: "add" | "del" | "ctx"; number: number; text: string };

const DIFF: DiffLine[] = [
  { kind: "ctx", number: 41, text: "export async function readSession(token: string) {" },
  { kind: "del", number: 42, text: "  const session = cache.get(token);" },
  { kind: "add", number: 42, text: "  const session = await store.find(token);" },
  { kind: "add", number: 43, text: "  if (!session) return null;" },
  { kind: "ctx", number: 44, text: "  return {" },
  { kind: "del", number: 45, text: "    expiresAt: session.expiresAt," },
  { kind: "add", number: 45, text: "    expiresAt: cookie.maxAge ?? session.expiresAt," },
  { kind: "ctx", number: 46, text: "    userId: session.userId," },
  { kind: "ctx", number: 47, text: "  };" },
];

const LINE_STYLE: Record<DiffLine["kind"], string> = {
  add: "bg-diff-add",
  del: "bg-diff-del",
  ctx: "",
};

const NOTE = "Expiry must come from the server, never from the cookie.";
const NOTE_AT = 300;

export function RadarDetailPanel({ frame }: { frame: number }) {
  const enter = progress(frame, SELECT_AT + 6, 36);
  const typed = Math.floor(mix(0, NOTE.length, progress(frame, NOTE_AT + 16, 70, (t) => t)));
  return (
    <div
      className="flex h-full flex-col gap-6 p-8"
      style={{ opacity: enter, transform: `translateX(${mix(32, 0, enter)}px)` }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[26px] font-semibold tracking-[-0.02em] text-foreground">src/auth/session-store.ts</span>
        <span className="flex items-center gap-4 text-[18px] tabular-nums">
          <span className="text-risk-low">+142</span>
          <span className="text-risk-high">−61</span>
          <RiskBadge tier="high" score={87} className="text-[17px]" />
        </span>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {REASONS.map((reason, index) => (
          <span
            key={reason.label}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-[16px] text-foreground"
            style={rise(frame, SELECT_AT + 26 + index * 5, 10, 30)}
          >
            <span className={`h-2 w-2 rounded-full ${reason.dot}`} />
            {reason.label}
          </span>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-border">
        {DIFF.map((line, index) => (
          <div key={`${line.kind}-${line.number}-${index}`} style={rise(frame, SELECT_AT + 50 + index * 3, 8, 26)}>
            <div className={`flex h-[38px] items-center gap-5 px-4 text-[17px] ${LINE_STYLE[line.kind]}`}>
              <span className="w-8 text-right text-muted-foreground tabular-nums">{line.number}</span>
              <span className="w-3 text-muted-foreground">{line.kind === "add" ? "+" : line.kind === "del" ? "−" : ""}</span>
              <span className="whitespace-pre text-foreground">{line.text}</span>
            </div>
            {index === 6 && frame >= NOTE_AT && (
              <div className="border-y border-border bg-sidebar px-4 py-3" style={pop(frame, NOTE_AT)}>
                <div className="flex items-start gap-3 rounded-xl border border-border bg-background px-4 py-3 shadow-raised">
                  <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div className="flex flex-col gap-1.5">
                    <span className="min-h-[26px] text-[18px] text-foreground">{NOTE.slice(0, typed)}</span>
                    <span className="text-[14px] text-muted-foreground" style={rise(frame, NOTE_AT + 96, 6, 24)}>
                      Review Note · readable by your agent over MCP
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
