import { cn } from "../lib/utils";

export type RiskTier = "high" | "medium" | "low";

const PILL_STYLE: Record<RiskTier, { pill: string; dot: string }> = {
  high: {
    pill: "bg-risk-high/10 text-risk-high",
    dot: "bg-risk-high",
  },
  medium: {
    pill: "bg-risk-medium/15 text-amber-700",
    dot: "bg-risk-medium",
  },
  low: {
    pill: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground/45",
  },
};

type RiskBadgeProps = {
  tier: RiskTier;
  score: number;
  className?: string;
};

export function RiskBadge({ tier, score, className }: RiskBadgeProps) {
  const { pill, dot } = PILL_STYLE[tier];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium tabular-nums",
        pill,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      <span>{score}</span>
      <span className="capitalize opacity-80">{tier}</span>
    </span>
  );
}
