import { RiskBadge, type RiskTier } from "@kog/ui";
import { FileCode2, Radar, Search } from "lucide-react";
import type { ReactNode } from "react";
import { mix, pop, progress } from "../lib/motion";

type PaletteRow = { label: string; hint: ReactNode; icon: ReactNode };

const QUERY = "session";

function fileRow(path: string, tier: RiskTier, score: number): PaletteRow {
  return {
    label: path,
    hint: <RiskBadge tier={tier} score={score} className="text-[15px]" />,
    icon: <FileCode2 className="h-5 w-5" />,
  };
}

const ROWS: PaletteRow[] = [
  fileRow("src/auth/session-store.ts", "high", 87),
  fileRow("src/auth/session-cookie.ts", "medium", 49),
  fileRow("tests/auth/session-store.test.ts", "low", 12),
  { label: "Go to Review Radar", hint: <span className="text-[15px] text-muted-foreground">Review</span>, icon: <Radar className="h-5 w-5" /> },
];

export function PaletteMock({ frame, openAt }: { frame: number; openAt: number }) {
  const typed = Math.floor(mix(0, QUERY.length, progress(frame, openAt + 16, 34, (t) => t)));
  const results = progress(frame, openAt + 44, 20);
  const active = frame > openAt + 96 ? 0 : -1;
  const confirm = progress(frame, openAt + 104, 8) - progress(frame, openAt + 112, 14);
  return (
    <div
      className="w-[860px] overflow-hidden rounded-[22px] border border-hairline bg-popover shadow-popover"
      style={pop(frame, openAt, 26)}
    >
      <div className="flex h-[72px] items-center gap-4 border-b border-border px-6">
        <Search className="h-6 w-6 text-muted-foreground" />
        <span className="text-[24px] text-foreground">
          {QUERY.slice(0, typed)}
          <span className="ml-0.5 inline-block h-7 w-[2px] translate-y-1 bg-primary" style={{ opacity: Math.floor(frame / 18) % 2 === 0 ? 1 : 0 }} />
        </span>
        {typed === 0 && <span className="text-[24px] text-muted-foreground">Search files and actions…</span>}
      </div>
      <div className="flex flex-col gap-1 p-3" style={{ opacity: results }}>
        {ROWS.map((row, index) => (
          <div
            key={row.label}
            className={`flex h-[60px] items-center justify-between rounded-xl px-4 ${index === active ? "bg-muted" : ""}`}
            style={{
              transform: `translateY(${mix(10, 0, progress(frame, openAt + 44 + index * 4, 24))}px) scale(${index === active ? 1 - confirm * 0.02 : 1})`,
            }}
          >
            <span className="flex items-center gap-4 text-[20px] text-foreground">
              <span className="text-muted-foreground">{row.icon}</span>
              {row.label}
            </span>
            {row.hint}
          </div>
        ))}
      </div>
    </div>
  );
}
