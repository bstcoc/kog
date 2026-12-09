import { Button, DiffStatusBadge, RiskBadge, type RiskTier } from "@kog/ui";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
} from "lucide-react";
import type { FileHealth } from "../../lib/types";

const REASON_DOT: Record<RiskTier, string> = {
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-muted-foreground/45",
};

type RadarFileHeaderProps = {
  file: FileHealth;
  position: string;
  isReviewed: boolean;
  onStep: (delta: number) => void;
  onToggleReviewed: () => void;
  onAddFileNote: () => void;
};

const STEP_CLASS =
  "kog-btn flex h-8 w-8 cursor-pointer items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground";

export function RadarFileHeader({
  file,
  position,
  isReviewed,
  onStep,
  onToggleReviewed,
  onAddFileNote,
}: RadarFileHeaderProps) {
  return (
    <div className="space-y-3 border-b border-border px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <DiffStatusBadge status={file.diff_status} />
          <h2 className="truncate text-sm font-semibold text-foreground">
            {file.path}
          </h2>
          <span className="shrink-0 text-xs font-medium tabular-nums">
            <span className="text-emerald-600">
              +{file.signals.lines_added}
            </span>{" "}
            <span className="text-risk-high">
              −{file.signals.lines_deleted}
            </span>
          </span>
          <RiskBadge tier={file.risk_tier} score={file.risk_score} />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onAddFileNote}>
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Note</span>
          </Button>
          <div className="inline-flex items-center rounded-md border border-border">
            <button
              type="button"
              aria-label="Previous file"
              onClick={() => onStep(-1)}
              className={STEP_CLASS}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="border-x border-border px-2.5 text-xs text-muted-foreground tabular-nums">
              {position}
            </span>
            <button
              type="button"
              aria-label="Next file"
              onClick={() => onStep(1)}
              className={STEP_CLASS}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Button
            variant={isReviewed ? "outline" : "default"}
            size="sm"
            aria-pressed={isReviewed}
            onClick={onToggleReviewed}
          >
            {isReviewed && <Check className="h-3.5 w-3.5 text-primary" />}
            <span>{isReviewed ? "Reviewed" : "Mark Reviewed"}</span>
          </Button>
        </div>
      </div>

      {file.reasons.length > 0 && (
        <ul aria-label="Risk Signals" className="flex flex-wrap gap-1.5">
          {file.reasons.map((reason) => (
            <li
              key={reason}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1 text-xs text-foreground"
            >
              <span
                className={`h-2 w-2 rounded-full ${REASON_DOT[file.risk_tier]}`}
              />
              {reason}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
