import { cn } from "../lib/utils";
import type { RiskTier } from "./risk-badge";

const FILL: Record<RiskTier, string> = {
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-muted-foreground/35",
};

type ScoreBarProps = {
  tier: RiskTier;
  score: number;
  className?: string;
};

export function ScoreBar({ tier, score, className }: ScoreBarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "block h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-muted",
        className,
      )}
    >
      <span
        className={cn("block h-full rounded-full", FILL[tier])}
        style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
      />
    </span>
  );
}
