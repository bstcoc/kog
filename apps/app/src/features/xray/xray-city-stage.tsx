import { Button, FloatingPanel, KogLogo } from "@kog/ui";
import { RotateCcw } from "lucide-react";
import { type ComponentProps, lazy, Suspense, useState } from "react";
import type { FileHealth } from "../../lib/types";
import { FileHealthRail } from "../shell/file-health-rail";
import { CityErrorBoundary } from "./city-error-boundary";
import { CityLegend } from "./city-legend";
import { GitUnavailableBanner } from "./git-unavailable-banner";
import { XrayFilters } from "./xray-filters";

const CodeCityCanvas = lazy(() =>
  import("./code-city-canvas").then((module) => ({
    default: module.CodeCityCanvas,
  })),
);

type XrayCityStageProps = {
  files: FileHealth[];
  activeFile: FileHealth | null;
  selectedPath: string | null;
  gitAvailable: boolean;
  filters: ComponentProps<typeof XrayFilters>;
  onSelect: (file: FileHealth) => void;
  onHover: (file: FileHealth | null) => void;
  onOpenInRadar: (path: string) => void;
};

export function XrayCityStage({
  files,
  activeFile,
  selectedPath,
  gitAvailable,
  filters,
  onSelect,
  onHover,
  onOpenInRadar,
}: XrayCityStageProps) {
  const [resetToken, setResetToken] = useState(0);

  return (
    <div className="relative h-full w-full overflow-hidden bg-white">
      <CityErrorBoundary>
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              <KogLogo className="kog-pulse mr-2.5 h-5 w-5 text-foreground" />
              Loading 3D Code City...
            </div>
          }
        >
          <CodeCityCanvas
            files={files}
            selectedPath={selectedPath}
            resetToken={resetToken}
            onSelect={onSelect}
            onHover={onHover}
          />
        </Suspense>
      </CityErrorBoundary>

      <div className="absolute top-16 left-5 z-10 flex max-w-md flex-col items-start gap-2">
        <FloatingPanel className="flex flex-wrap items-center gap-2 p-1.5">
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
        {!gitAvailable && <GitUnavailableBanner />}
      </div>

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
