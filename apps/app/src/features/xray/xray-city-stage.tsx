import { Button, FloatingPanel } from "@kog/ui";
import { RotateCcw } from "lucide-react";
import { type ComponentProps, useState } from "react";
import type { FileHealth } from "../../lib/types";
import { FileHealthRail } from "../shell/file-health-rail";
import { CityLegend } from "./city-legend";
import { CodeCityCanvas } from "./code-city-canvas";
import { XrayFilters } from "./xray-filters";

type XrayCityStageProps = {
  files: FileHealth[];
  activeFile: FileHealth | null;
  selectedPath: string | null;
  filters: ComponentProps<typeof XrayFilters>;
  onSelect: (file: FileHealth) => void;
  onHover: (file: FileHealth | null) => void;
  onOpenInRadar: (path: string) => void;
};

export function XrayCityStage({
  files,
  activeFile,
  selectedPath,
  filters,
  onSelect,
  onHover,
  onOpenInRadar,
}: XrayCityStageProps) {
  const [resetToken, setResetToken] = useState(0);

  return (
    <div className="relative h-full w-full overflow-hidden bg-white">
      <CodeCityCanvas
        files={files}
        selectedPath={selectedPath}
        resetToken={resetToken}
        onSelect={onSelect}
        onHover={onHover}
      />

      <FloatingPanel className="absolute top-16 left-5 z-10 flex flex-wrap items-center gap-2 p-1.5">
        <XrayFilters {...filters} compact />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setResetToken((n) => n + 1)}
          aria-label="Recenter view (Esc, F or double-click)"
          className="h-8 rounded-xl px-2.5 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </Button>
      </FloatingPanel>

      <FloatingPanel className="absolute top-16 right-5 z-10 hidden w-[300px] overflow-hidden lg:block">
        <FileHealthRail
          file={activeFile}
          floating
          onOpenInRadar={onOpenInRadar}
        />
      </FloatingPanel>

      <CityLegend />
    </div>
  );
}
