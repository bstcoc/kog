import { DiffStatusBadge, RiskBadge, ScoreBar, Tooltip } from "@kog/ui";
import {
  districtOf,
  pathWithinDistrict,
  testPairingLabel,
} from "../../lib/file-labels";
import type { FileHealth } from "../../lib/types";
import { DistrictPill } from "./district-pill";

type XrayTableRowProps = {
  file: FileHealth;
  selected: boolean;
  showDistrict: boolean;
  onSelect: (file: FileHealth) => void;
};

export function XrayTableRow({
  file,
  selected,
  showDistrict,
  onSelect,
}: XrayTableRowProps) {
  const fileLabel = showDistrict ? pathWithinDistrict(file.path) : file.path;

  return (
    <tr
      tabIndex={0}
      aria-label={file.path}
      onClick={() => onSelect(file)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(file);
        }
      }}
      className={`kog-table-row h-11 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
        selected ? "bg-muted/70" : ""
      }`}
    >
      <td className="w-full max-w-0 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <DiffStatusBadge status={file.diff_status} />
          <Tooltip content={file.path}>
            <span className="truncate text-[12.5px] text-foreground">
              {fileLabel}
            </span>
          </Tooltip>
        </div>
      </td>
      {showDistrict && (
        <td className="px-4 py-2.5">
          <DistrictPill district={districtOf(file.path)} />
        </td>
      )}
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <ScoreBar
            tier={file.risk_tier}
            score={file.risk_score}
            className="w-10"
          />
          <RiskBadge tier={file.risk_tier} score={file.risk_score} />
        </div>
      </td>
      <td className="px-4 py-2.5 text-[13px] text-muted-foreground tabular-nums">
        {file.signals.churn_90d}
      </td>
      <td className="px-4 py-2.5 text-[13px] text-muted-foreground tabular-nums">
        {file.signals.loc}
      </td>
      <td className="px-4 py-2.5 text-[13px] whitespace-nowrap text-muted-foreground">
        {testPairingLabel(file)}
      </td>
    </tr>
  );
}
