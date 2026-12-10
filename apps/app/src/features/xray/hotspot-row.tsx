import { Button, RiskBadge, ScoreBar } from "@kog/ui";
import type { FileHealth } from "../../lib/types";

type HotspotRowProps = {
  rank: number;
  file: FileHealth;
  selected: boolean;
  onSelect: (file: FileHealth) => void;
};

export function HotspotRow({
  rank,
  file,
  selected,
  onSelect,
}: HotspotRowProps) {
  const signals =
    file.reasons.length > 0 ? file.reasons.join(" · ") : "No Risk Signals";

  return (
    <li>
      <Button
        variant="ghost"
        onClick={() => onSelect(file)}
        aria-current={selected || undefined}
        className={`kog-table-row grid h-auto w-full grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-4 rounded-none px-5 py-3 text-left font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
          selected ? "bg-muted/70" : ""
        }`}
      >
        <span className="text-sm font-semibold text-muted-foreground tabular-nums">
          #{rank}
        </span>
        <span className="min-w-0 space-y-1">
          <span className="block truncate text-[13px] font-medium text-foreground">
            {file.path}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {signals}
          </span>
        </span>
        <span className="flex items-center gap-4">
          <span className="hidden text-xs whitespace-nowrap text-muted-foreground tabular-nums md:inline">
            {file.signals.churn_90d} churn · {file.signals.loc} LOC
          </span>
          <ScoreBar
            tier={file.risk_tier}
            score={file.risk_score}
            className="w-10"
          />
          <RiskBadge tier={file.risk_tier} score={file.risk_score} />
        </span>
      </Button>
    </li>
  );
}
