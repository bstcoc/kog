import { EmptyState } from "@kog/ui";
import { Flame } from "lucide-react";
import type { FileHealth } from "../../lib/types";
import { HotspotRow } from "./hotspot-row";

type HotspotTriageProps = {
  hotspots: FileHealth[];
  selectedPath: string | null;
  onSelect: (file: FileHealth) => void;
};

export function HotspotTriage({
  hotspots,
  selectedPath,
  onSelect,
}: HotspotTriageProps) {
  if (hotspots.length === 0) {
    return (
      <div className="flex justify-center rounded-lg border border-border bg-card">
        <EmptyState
          icon={<Flame className="h-5 w-5" />}
          heading="No Hotspots found"
          description="No file combines a medium Risk Score, or recent churn with a large size, in this selection."
        />
      </div>
    );
  }

  return (
    <ol
      aria-label="Hotspots"
      className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card"
    >
      {hotspots.map((file, index) => (
        <HotspotRow
          key={file.path}
          rank={index + 1}
          file={file}
          selected={file.path === selectedPath}
          onSelect={onSelect}
        />
      ))}
    </ol>
  );
}
