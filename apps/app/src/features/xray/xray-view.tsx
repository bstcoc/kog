import { EmptyState } from "@kog/ui";
import { Box } from "lucide-react";
import { useMemo, useState } from "react";
import { districtOf, isHotspot } from "../../lib/file-labels";
import type { FileHealth } from "../../lib/types";
import { FileHealthRail } from "../shell/file-health-rail";
import { GitUnavailableBanner } from "./git-unavailable-banner";
import { HotspotTriage } from "./hotspot-triage";
import { XrayCityStage } from "./xray-city-stage";
import { XrayFilters } from "./xray-filters";
import { XrayTable } from "./xray-table";

export type XrayTab = "city" | "table" | "hotspots";

const HOTSPOT_LIMIT = 30;

type XrayViewProps = {
  files: FileHealth[];
  gitAvailable: boolean;
  tab: XrayTab;
  districts: string[];
  selectedDistrict: string;
  selectedPath: string | null;
  onSelectDistrict: (district: string) => void;
  onSelectPath: (path: string | null) => void;
  onOpenInRadar: (path: string) => void;
};

export function XrayView({
  files,
  gitAvailable,
  tab,
  districts,
  selectedDistrict,
  selectedPath,
  onSelectDistrict,
  onSelectPath,
  onOpenInRadar,
}: XrayViewProps) {
  const [query, setQuery] = useState("");
  const [hovered, setHovered] = useState<FileHealth | null>(null);

  const selected = useMemo(
    () =>
      selectedPath
        ? (files.find((f) => f.path === selectedPath) ?? null)
        : null,
    [files, selectedPath],
  );

  const filtered = useMemo(() => {
    const base = files.filter((f) => {
      if (
        selectedDistrict !== "all" &&
        districtOf(f.path) !== selectedDistrict
      ) {
        return false;
      }
      if (query.trim() === "") return true;
      return f.path.toLowerCase().includes(query.trim().toLowerCase());
    });
    if (tab === "hotspots") {
      return base
        .filter(isHotspot)
        .sort((a, b) => b.risk_score - a.risk_score)
        .slice(0, HOTSPOT_LIMIT);
    }
    return base;
  }, [files, selectedDistrict, query, tab]);

  const activeFile = hovered ?? selected ?? filtered[0] ?? null;

  if (files.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <EmptyState
          icon={<Box className="h-5 w-5" />}
          heading="No scannable files found"
          description="KOG found no non-binary, non-ignored files in this repository."
        />
      </div>
    );
  }

  const filters = {
    districts,
    selectedDistrict,
    onSelectDistrict,
    query,
    onQueryChange: setQuery,
  };

  if (tab === "city") {
    return (
      <XrayCityStage
        files={filtered}
        activeFile={activeFile}
        selectedPath={selected?.path ?? null}
        gitAvailable={gitAvailable}
        filters={filters}
        onSelect={(file) => onSelectPath(file.path)}
        onHover={setHovered}
        onOpenInRadar={onOpenInRadar}
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="min-h-0 flex-1 overflow-y-auto pb-24">
        <div className="space-y-5 px-8 py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                {tab === "hotspots" ? "Hotspots" : "Codebase X-Ray"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {tab === "hotspots"
                  ? "Files combining churn with size or a medium Risk Score, ranked for triage."
                  : "All repository files by size, 90-day git churn, and Risk Score."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <XrayFilters {...filters} />
            </div>
          </div>

          {!gitAvailable && <GitUnavailableBanner />}

          {tab === "hotspots" ? (
            <HotspotTriage
              hotspots={filtered}
              selectedPath={selected?.path ?? null}
              onSelect={(file) => onSelectPath(file.path)}
            />
          ) : (
            <XrayTable
              files={filtered}
              selectedPath={selected?.path ?? null}
              showDistrict={selectedDistrict === "all"}
              onSelect={(file) => onSelectPath(file.path)}
            />
          )}
        </div>
      </div>

      <FileHealthRail file={activeFile} onOpenInRadar={onOpenInRadar} />
    </div>
  );
}
