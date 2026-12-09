import { FloatingPanel, RiskBadge } from "@kog/ui";
import type { Ref } from "react";
import { testPairingLabel } from "../../lib/file-labels";
import type { FileHealth } from "../../lib/types";

type CityHoverCardProps = {
  ref: Ref<HTMLDivElement>;
  file: FileHealth;
};

export function CityHoverCard({ ref, file }: CityHoverCardProps) {
  return (
    <FloatingPanel
      ref={ref}
      role="tooltip"
      style={{ visibility: "hidden" }}
      className="absolute top-0 left-0 w-max max-w-[320px] rounded-xl px-3 py-2"
    >
      <div className="flex items-center gap-2">
        <p className="truncate text-[12.5px] font-medium text-foreground">
          {file.path}
        </p>
        <RiskBadge tier={file.risk_tier} score={file.risk_score} />
      </div>
      <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
        {file.signals.churn_90d} commits · {file.signals.loc} LOC ·{" "}
        {testPairingLabel(file)}
      </p>
    </FloatingPanel>
  );
}
