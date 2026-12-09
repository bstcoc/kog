import { DiffStatusBadge, RiskBadge, ScoreBar } from "@kog/ui";
import { useMemo, useState } from "react";
import { districtOf, testPairingLabel } from "../../lib/file-labels";
import type { FileHealth } from "../../lib/types";
import { SortHeader } from "./xray-sort-header";

type SortKey = "risk_score" | "churn_90d" | "loc" | "path";

type XrayTableProps = {
  files: FileHealth[];
  selectedPath: string | null;
  onSelect: (file: FileHealth) => void;
};

export function XrayTable({ files, selectedPath, onSelect }: XrayTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("risk_score");
  const [asc, setAsc] = useState(false);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setAsc(key === "path");
    }
  }

  const sorted = useMemo(
    () =>
      [...files].sort((a, b) => {
        const dir = asc ? 1 : -1;
        switch (sortKey) {
          case "path":
            return a.path.localeCompare(b.path) * dir;
          case "churn_90d":
            return (a.signals.churn_90d - b.signals.churn_90d) * dir;
          case "loc":
            return (a.signals.loc - b.signals.loc) * dir;
          default:
            return (a.risk_score - b.risk_score) * dir;
        }
      }),
    [files, sortKey, asc],
  );

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-[13px] whitespace-nowrap text-muted-foreground">
            <tr>
              <SortHeader
                label="File"
                active={sortKey === "path"}
                asc={asc}
                onClick={() => toggleSort("path")}
              />
              <th className="hidden px-4 py-3 font-medium 2xl:table-cell">
                District
              </th>
              <SortHeader
                label="Risk Score"
                active={sortKey === "risk_score"}
                asc={asc}
                onClick={() => toggleSort("risk_score")}
              />
              <SortHeader
                label="Churn (90d)"
                active={sortKey === "churn_90d"}
                asc={asc}
                onClick={() => toggleSort("churn_90d")}
              />
              <SortHeader
                label="LOC"
                active={sortKey === "loc"}
                asc={asc}
                onClick={() => toggleSort("loc")}
              />
              <th className="px-4 py-3 font-medium">Test Pairing</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sorted.map((file) => {
              const isSelected = file.path === selectedPath;
              const testText = testPairingLabel(file);

              return (
                <tr
                  key={file.path}
                  tabIndex={0}
                  onClick={() => onSelect(file)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(file);
                    }
                  }}
                  className={`kog-table-row h-11 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                    isSelected ? "bg-muted/70" : ""
                  }`}
                >
                  <td className="w-full max-w-0 px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <DiffStatusBadge status={file.diff_status} />
                      <span className="truncate text-[12.5px] text-foreground">
                        {file.path}
                      </span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-2.5 text-xs text-muted-foreground 2xl:table-cell">
                    {districtOf(file.path)}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <ScoreBar
                        tier={file.risk_tier}
                        score={file.risk_score}
                        className="w-10"
                      />
                      <RiskBadge
                        tier={file.risk_tier}
                        score={file.risk_score}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-[13px] text-muted-foreground tabular-nums">
                    {file.signals.churn_90d}
                  </td>
                  <td className="px-4 py-2.5 text-[13px] text-muted-foreground tabular-nums">
                    {file.signals.loc}
                  </td>
                  <td className="px-4 py-2.5 text-[13px] whitespace-nowrap text-muted-foreground">
                    {testText}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
