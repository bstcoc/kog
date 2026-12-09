import { Button } from "@kog/ui";
import { ArrowRight, Box, GitBranch, Radar } from "lucide-react";
import type { FileHealth, ScopeRequest } from "../../lib/types";
import { AgentOnboardPill } from "../onboarding/agent-onboard-pill";
import { HotspotList } from "./hotspot-list";

type HomeViewProps = {
  files: FileHealth[];
  onOpenRadar: () => void;
  scope: ScopeRequest;
  repoRoot: string;
  onChangeScope: (scope: ScopeRequest) => void;
  onSwitchToXray: () => void;
};

function stagger(index: number): React.CSSProperties {
  return { "--i": index } as React.CSSProperties;
}

export function HomeView({
  files,
  onOpenRadar,
  scope,
  repoRoot,
  onChangeScope,
  onSwitchToXray,
}: HomeViewProps) {
  const topHotspots = files.slice(0, 4);
  const totalLoc = files.reduce((sum, f) => sum + f.signals.loc, 0);
  const changed = files.filter((f) => f.diff_status !== "unchanged");
  const changedHigh = changed.filter((f) => f.risk_tier === "high").length;

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-6 pt-10 pb-28">
      <div className="m-auto flex w-full max-w-2xl flex-col items-center">
        <div className="kog-enter mb-10" style={stagger(0)}>
          <AgentOnboardPill repoRoot={repoRoot} />
        </div>

        <section className="kog-enter text-center" style={stagger(1)}>
          <h1 className="text-[32px] leading-[1.15] font-semibold tracking-[-0.025em] text-foreground">
            {changed.length === 0
              ? "Nothing to review"
              : `${changed.length} ${changed.length === 1 ? "change" : "changes"} to review`}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-balance text-muted-foreground">
            {changed.length === 0 ? "Your working tree is clean. " : ""}
            {changed.length > 0 && (
              <>
                <span className="text-foreground tabular-nums">
                  {changedHigh} high-risk
                </span>{" "}
                {changedHigh === 1 ? "file" : "files"} in this Diff Scope.{" "}
              </>
            )}
            KOG scanned{" "}
            <span className="text-foreground tabular-nums">
              {files.length} files
            </span>{" "}
            and{" "}
            <span className="text-foreground tabular-nums">
              {totalLoc.toLocaleString()} lines
            </span>
            .
          </p>
        </section>

        <div
          className="kog-enter mt-8 flex flex-wrap items-center justify-center gap-3"
          style={stagger(2)}
        >
          {changed.length > 0 && (
            <Button onClick={onOpenRadar} className="h-10 px-4 text-sm">
              <Radar className="h-4 w-4" />
              <span>Review changes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant={changed.length > 0 ? "outline" : "default"}
            onClick={onSwitchToXray}
            className="h-10 px-4 text-sm"
          >
            <Box className="h-4 w-4" />
            <span>Explore Code City</span>
            {changed.length === 0 && <ArrowRight className="h-3.5 w-3.5" />}
          </Button>
          {changed.length === 0 && scope !== "branch" && (
            <Button
              variant="outline"
              onClick={() => onChangeScope("branch")}
              className="h-10 px-4 text-sm"
            >
              <GitBranch className="h-4 w-4" />
              <span>Compare branch</span>
            </Button>
          )}
        </div>

        {topHotspots.length > 0 && (
          <section className="kog-enter mt-14 w-full" style={stagger(3)}>
            <HotspotList files={topHotspots} onViewAll={onSwitchToXray} />
          </section>
        )}
      </div>
    </div>
  );
}
