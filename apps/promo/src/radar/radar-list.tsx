import { RiskBadge } from "@kog/ui";
import { EASE_IN_OUT, mix, progress, rise } from "../lib/motion";
import { ALPHABETICAL_FILES, CHANGED_FILES } from "../lib/promo-data";

const ROW = 78;
export const SELECT_AT = 150;

export function RadarList({ frame }: { frame: number }) {
  const selected = progress(frame, SELECT_AT, 24);
  return (
    <div className="flex h-full flex-col border-r border-border">
      <div className="flex shrink-0 flex-col gap-3 border-b border-border px-6 pt-5 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-[20px] font-semibold tracking-tight text-foreground">Review Radar</span>
          <span className="rounded-md border border-border px-2 py-px text-[13px] font-medium text-muted-foreground">
            Working tree
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="shrink-0 text-[15px] text-muted-foreground tabular-nums">8 changed · 3 high · 0/8 reviewed</span>
          <span className="flex h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <span className="h-full bg-risk-high" style={{ width: "37.5%" }} />
            <span className="h-full bg-risk-medium" style={{ width: "37.5%" }} />
          </span>
        </div>
      </div>
      <div className="relative mt-3 flex-1">
        {CHANGED_FILES.map((file, rank) => {
          const alphabetical = ALPHABETICAL_FILES.indexOf(file);
          const sort = progress(frame, 36 + rank * 2, 54, EASE_IN_OUT);
          const score = Math.round(file.score * progress(frame, 70 + rank * 4, 40));
          const isTop = rank === 0;
          return (
            <div
              key={file.path}
              className="absolute inset-x-3 flex items-center justify-between rounded-lg px-4"
              style={{
                height: ROW - 8,
                top: mix(alphabetical, rank, sort) * ROW,
                background: isTop ? `color-mix(in oklch, var(--primary) ${selected * 7}%, transparent)` : undefined,
                ...rise(frame, 4 + alphabetical * 3, 12, 30),
              }}
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-[18px] text-foreground">{file.path}</span>
                <span className="text-[14px] text-muted-foreground" style={{ opacity: progress(frame, 84 + rank * 4, 30) }}>
                  {file.reason}
                </span>
              </span>
              <span style={{ opacity: progress(frame, 70 + rank * 4, 24) }}>
                <RiskBadge tier={file.tier} score={score} className="text-[15px]" />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
