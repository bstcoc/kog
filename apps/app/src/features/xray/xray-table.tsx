import { useMemo, useState } from "react";
import type { FileHealth } from "../../lib/types";
import { XrayPagination } from "./xray-pagination";
import { SortHeader } from "./xray-sort-header";
import { XrayTableRow } from "./xray-table-row";

const PAGE_SIZE = 100;

type SortKey = "risk_score" | "churn_90d" | "loc" | "path";

type XrayTableProps = {
  files: FileHealth[];
  selectedPath: string | null;
  showDistrict: boolean;
  onSelect: (file: FileHealth) => void;
};

export function XrayTable({
  files,
  selectedPath,
  showDistrict,
  onSelect,
}: XrayTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("risk_score");
  const [asc, setAsc] = useState(false);
  const [requestedPage, setPage] = useState(0);
  const [pagedFiles, setPagedFiles] = useState(files);
  if (pagedFiles !== files) {
    setPagedFiles(files);
    setPage(0);
  }

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setAsc(key === "path");
    }
    setPage(0);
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

  const lastPage = Math.max(0, Math.ceil(sorted.length / PAGE_SIZE) - 1);
  const page = Math.min(requestedPage, lastPage);
  const visible = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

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
              {showDistrict && (
                <th className="px-4 py-3 font-medium">District</th>
              )}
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
            {visible.map((file) => (
              <XrayTableRow
                key={file.path}
                file={file}
                selected={file.path === selectedPath}
                showDistrict={showDistrict}
                onSelect={onSelect}
              />
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > 0 && (
        <XrayPagination
          page={page}
          pageSize={PAGE_SIZE}
          total={sorted.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
