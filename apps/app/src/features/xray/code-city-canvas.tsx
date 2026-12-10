import { Button, EmptyState } from "@kog/ui";
import { Box } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { FileHealth } from "../../lib/types";
import { buildCityLayout } from "./city-layout";
import { CityHoverCard } from "./city-hover-card";
import type { CityProjection } from "./city-projection";
import { type CitySceneController, mountCityScene } from "./city-scene";

type CodeCityCanvasProps = {
  files: FileHealth[];
  selectedPath: string | null;
  resetToken: number;
  onSelect: (file: FileHealth) => void;
  onHover: (file: FileHealth | null) => void;
};

function detectWebglSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function CodeCityCanvas({
  files,
  selectedPath,
  resetToken,
  onSelect,
  onHover,
}: CodeCityCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<CitySceneController | null>(null);
  const labelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const hoverCardRef = useRef<HTMLDivElement | null>(null);
  const [hoveredFile, setHoveredFile] = useState<FileHealth | null>(null);
  const [webglSupported] = useState(detectWebglSupport);
  const layout = useMemo(() => buildCityLayout(files), [files]);

  const onSelectRef = useRef(onSelect);
  const onHoverRef = useRef(onHover);
  const selectedPathRef = useRef(selectedPath);

  useEffect(() => {
    onSelectRef.current = onSelect;
    onHoverRef.current = onHover;
    selectedPathRef.current = selectedPath;
  }, [onSelect, onHover, selectedPath]);

  useEffect(() => {
    controllerRef.current?.setSelected(selectedPath);
  }, [selectedPath]);

  useEffect(() => {
    if (resetToken > 0) {
      controllerRef.current?.resetView();
    }
  }, [resetToken]);

  useEffect(() => {
    const container = containerRef.current;
    if (!webglSupported || !container || layout.buildings.length === 0) return;

    const controller = mountCityScene({
      container,
      layout,
      initialSelected: selectedPathRef.current,
      onSelect: (node) => onSelectRef.current(node.file),
      onHover: (node) => {
        setHoveredFile(node?.file ?? null);
        onHoverRef.current(node?.file ?? null);
      },
      onProject: ({ labels, hoverAnchor }: CityProjection) => {
        const card = hoverCardRef.current;
        if (card && hoverAnchor) {
          card.style.transform = `translate3d(${hoverAnchor.x}px, ${hoverAnchor.y}px, 0) translate(-50%, calc(-100% - 10px))`;
          card.style.visibility = "visible";
        }
        for (const item of labels) {
          const el = labelRefs.current.get(item.name);
          if (!el) continue;
          if (!item.visible) {
            el.style.opacity = "0";
            el.style.pointerEvents = "none";
          } else {
            el.style.transform = `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -50%)`;
            el.style.opacity = String(item.opacity);
            el.style.pointerEvents = "auto";
          }
        }
      },
    });
    if (!controller) return;
    controllerRef.current = controller;

    const observer = new ResizeObserver(() => {
      controller.resize(container.clientWidth, container.clientHeight);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      controller.dispose();
      controllerRef.current = null;
    };
  }, [layout, webglSupported]);

  if (!webglSupported) {
    return (
      <div className="flex h-full items-center justify-center bg-sidebar p-8 text-center text-[13px] text-muted-foreground">
        WebGL is unavailable in this browser context. Switch to the Hotspots tab to
        inspect all Codebase X-Ray Hotspots.
      </div>
    );
  }

  if (layout.buildings.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-sidebar p-8">
        <EmptyState
          icon={<Box className="h-5 w-5" />}
          heading="No matching files"
          description="Try clearing the district filter or search query to see buildings in the Code City."
        />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div
        ref={containerRef}
        aria-label="3D Code City canvas"
        className="h-full w-full"
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {layout.districts.map((d) => (
          <Button
            key={d.name}
            variant="outline"
            size="sm"
            ref={(el) => {
              if (el) labelRefs.current.set(d.name, el);
              else labelRefs.current.delete(d.name);
            }}
            onClick={() => controllerRef.current?.flyToDistrict(d.name)}
            style={{ opacity: 0 }}
            className="absolute top-0 left-0 h-auto bg-background/85 px-2 py-0.5 text-[11px] text-foreground/90 transition-colors hover:border-primary/40 hover:bg-background/85 hover:text-primary"
          >
            {d.name}
          </Button>
        ))}
        {hoveredFile && <CityHoverCard ref={hoverCardRef} file={hoveredFile} />}
      </div>
    </div>
  );
}
