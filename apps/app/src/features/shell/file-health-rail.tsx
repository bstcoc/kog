import { Button, RiskBadge } from "@kog/ui";
import { ArrowUpRight } from "lucide-react";
import { testPairingLabel } from "../../lib/file-labels";
import type { FileHealth } from "../../lib/types";
import { districtOf } from "../xray/city-layout";
import { RailRow } from "./rail-row";

type FileHealthRailProps = {
  file: FileHealth | null;
  floating?: boolean;
  onOpenInRadar?: (path: string) => void;
};

export function FileHealthRail({
  file,
  floating = false,
  onOpenInRadar,
}: FileHealthRailProps) {
  const baseClass = floating
    ? "flex flex-col gap-4 p-4"
    : "flex w-full shrink-0 flex-col gap-6 overflow-y-auto border-t border-border bg-background p-6 pb-24 lg:w-[320px] lg:border-t-0 lg:border-l";

  if (!file) {
    return (
      <aside aria-label="File details" className={baseClass}>
        <p className="text-sm font-medium text-foreground">File Details</p>
        <p className="text-[13px] text-muted-foreground">
          Select a file to inspect its Risk Signals.
        </p>
      </aside>
    );
  }

  const isChanged = file.diff_status !== "unchanged";
  const testLabel = testPairingLabel(file);

  return (
    <aside aria-label="File details" className={baseClass}>
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Risk Summary
            </h3>
            <span className="text-xs text-muted-foreground">
              {districtOf(file.path)}
            </span>
          </div>
          {floating && (
            <p className="truncate text-xs text-muted-foreground">
              {file.path}
            </p>
          )}
        </div>

        <dl className="space-y-2.5 text-[13px]">
          <RailRow
            label="Risk Score"
            value={<RiskBadge tier={file.risk_tier} score={file.risk_score} />}
          />
          <RailRow
            label="Churn (90d)"
            value={`${file.signals.churn_90d} commits`}
          />
          <RailRow label="Size" value={`${file.signals.loc} LOC`} />
          <RailRow
            label="Indent depth"
            value={`max ${file.signals.max_indent_depth}`}
          />
          <RailRow
            label="Diff"
            value={
              isChanged
                ? `+${file.signals.lines_added} −${file.signals.lines_deleted}`
                : "Unchanged"
            }
          />
          <RailRow label="Test Pairing" value={testLabel} />
          {file.signals.sensitive_zones.length > 0 && (
            <RailRow
              label="Sensitive Zones"
              value={file.signals.sensitive_zones.join(", ")}
            />
          )}
        </dl>

        {file.reasons.length > 0 && (
          <div className="space-y-1 border-t border-border pt-3">
            <p className="text-xs font-medium text-muted-foreground">
              Contributing Signals
            </p>
            <ul className="space-y-1 text-[13px] text-muted-foreground">
              {file.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {isChanged && onOpenInRadar && (
          <Button
            variant="default"
            size="sm"
            onClick={() => onOpenInRadar(file.path)}
            className="w-full"
          >
            <span>Inspect in Review Radar</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </aside>
  );
}
