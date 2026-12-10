import { Button, Card, RiskBadge, ScoreBar } from "@kog/ui";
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
        <Button variant="ghost" size="sm" onClick={onViewAll} className="h-auto px-2 py-1 font-normal">
          View all
        </Button>
      </div>
      <Card asChild>
        <ul className="divide-y divide-border overflow-hidden">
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
      </Card>
    </>
  );
}
