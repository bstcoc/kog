import { RiskBadge, ScoreBar } from "@kog/ui";
import type { FileHealth } from "../../lib/types";

type HotspotListProps = {
  files: FileHealth[];
  onViewAll: () => void;
};

export function HotspotList({ files, onViewAll }: HotspotListProps) {
  return (
    <>
      <div className="mb-3 flex items-baseline justify-between px-1">
        <h2 className="text-sm font-medium text-foreground">Hotspots</h2>
        <button
          type="button"
          onClick={onViewAll}
          className="kog-btn cursor-pointer text-[13px] text-muted-foreground hover:text-foreground"
        >
          View all
        </button>
      </div>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {files.map((file) => (
          <li
            key={file.path}
            className="flex h-11 items-center justify-between gap-4 px-5"
          >
            <span className="truncate text-[13px] text-foreground">
              {file.path}
            </span>
            <div className="flex shrink-0 items-center gap-4">
              <span className="text-xs text-muted-foreground tabular-nums">
                {file.signals.churn_90d} commits · {file.signals.loc} LOC
              </span>
              <ScoreBar tier={file.risk_tier} score={file.risk_score} />
              <RiskBadge tier={file.risk_tier} score={file.risk_score} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
