import {
  Badge,
  Button,
  DiffStatusBadge,
  RiskBadge,
  type RiskTier,
  SearchInput,
  SegmentedControl,
} from "@kog/ui";
import { Check } from "lucide-react";
import { useState } from "react";
import { SCOPE_LABELS } from "../../lib/file-labels";
import type { DiffScope, FileHealth } from "../../lib/types";

type TierFilter = "all" | RiskTier;

type RadarListProps = {
  files: FileHealth[];
  activeScope: DiffScope;
  activePath: string;
  reviewedSet: Set<string>;
  onSelectFile: (path: string) => void;
};

function countTier(files: FileHealth[], tier: RiskTier): number {
  return files.filter((f) => f.risk_tier === tier).length;
}

export function RadarList({
  files,
  activeScope,
  activePath,
  reviewedSet,
  onSelectFile,
}: RadarListProps) {
  const [query, setQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");

  const highCount = countTier(files, "high");
  const mediumCount = countTier(files, "medium");
  const reviewedCount = files.filter((f) => reviewedSet.has(f.path)).length;
  const needle = query.trim().toLowerCase();
  const filtered = files.filter(
    (f) =>
      (tierFilter === "all" || f.risk_tier === tierFilter) &&
      f.path.toLowerCase().includes(needle),
  );

  return (
    <section
      aria-label="Changed files"
      className="flex min-h-0 w-72 shrink-0 flex-col border-r border-border lg:w-[340px] xl:w-[380px]"
    >
      <div className="space-y-3 border-b border-border px-5 pt-5 pb-4">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-semibold tracking-tight text-foreground">
            Review Radar
          </h1>
          <Badge
            variant="outline"
            className="rounded-md px-1.5 py-px text-[11px] text-muted-foreground"
          >
            {SCOPE_LABELS[activeScope]}
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {files.length} changed · {highCount} high · {reviewedCount}/
            {files.length} reviewed
          </p>
          <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-risk-high"
              style={{ width: `${(highCount / files.length) * 100}%` }}
            />
            <div
              className="h-full bg-risk-medium"
              style={{ width: `${(mediumCount / files.length) * 100}%` }}
            />
          </div>
        </div>
        <SearchInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search changed files..."
          aria-label="Filter changed files"
          className="h-8"
        />
        <SegmentedControl<TierFilter>
          ariaLabel="Filter by Risk Tier"
          value={tierFilter}
          onChange={setTierFilter}
          options={[
            { value: "all", label: "All", badge: files.length },
            { value: "high", label: "High", badge: highCount },
            { value: "medium", label: "Medium", badge: mediumCount },
            { value: "low", label: "Low", badge: countTier(files, "low") },
          ]}
        />
      </div>

      <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2 pb-24">
        {filtered.map((file) => {
          const isActive = file.path === activePath;
          const slash = file.path.lastIndexOf("/");
          return (
            <li key={file.path}>
              <Button
                variant="ghost"
                aria-current={isActive}
                onClick={() => onSelectFile(file.path)}
                className={`h-auto w-full justify-start gap-2.5 rounded-lg px-3 py-2 text-left font-normal ${
                  isActive ? "bg-primary/7 text-foreground hover:bg-primary/7" : "hover:bg-muted/60"
                }`}
              >
                <DiffStatusBadge status={file.diff_status} />
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 text-[13px]">
                    <span className="truncate text-muted-foreground">
                      {file.path.slice(0, slash + 1)}
                    </span>
                    <span className="shrink-0 font-medium text-foreground">
                      {file.path.slice(slash + 1)}
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {file.reasons[0] ?? "No Risk Signals"}
                  </p>
                </div>
                {reviewedSet.has(file.path) && (
                  <Check
                    aria-label="Reviewed"
                    className="h-3.5 w-3.5 shrink-0 text-primary"
                  />
                )}
                <RiskBadge tier={file.risk_tier} score={file.risk_score} />
              </Button>
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="px-3 py-10 text-center text-[13px] text-muted-foreground">
            No changed files match the current filter.
          </li>
        )}
      </ul>
    </section>
  );
}
