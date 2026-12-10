import {
  Button,
  FloatingPanel,
  Kbd,
  SegmentedControl,
  Separator,
} from "@kog/ui";
import { Box, House, MessageSquare, Radar, Search } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { XrayTab } from "../xray/xray-view";
import { DockItem } from "./dock-item";

export type AppSection = "home" | "radar" | "notes" | "xray";

type FloatingDockProps = {
  section: AppSection;
  onSelectSection: (section: AppSection) => void;
  xrayTab: XrayTab;
  onSelectXrayTab: (tab: XrayTab) => void;
  changedCount: number;
  notesCount: number;
  totalFiles: number;
  onOpenPalette: () => void;
};

export function FloatingDock({
  section,
  onSelectSection,
  xrayTab,
  onSelectXrayTab,
  changedCount,
  notesCount,
  totalFiles,
  onOpenPalette,
}: FloatingDockProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const indicator = useActiveIndicator(trackRef, section);

  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4"
    >
      <FloatingPanel
        ref={trackRef}
        className="pointer-events-auto relative flex items-center gap-1 p-1.5"
      >
        <span
          aria-hidden="true"
          className={`absolute top-1.5 left-0 h-9 rounded-md bg-foreground ${
            indicator.animate ? "kog-dock-indicator" : ""
          }`}
          style={{
            width: indicator.width,
            transform: `translateX(${indicator.x}px)`,
            opacity: indicator.width > 0 ? 1 : 0,
          }}
        />
        <DockItem
          value="home"
          icon={<House className="h-4 w-4" />}
          label="Home"
          active={section === "home"}
          onClick={() => onSelectSection("home")}
        />
        <DockItem
          icon={<Radar className="h-4 w-4" />}
          label="Review Radar"
          badge={changedCount}
          highlightBadge={changedCount > 0}
          value="radar"
          active={section === "radar"}
          onClick={() => onSelectSection("radar")}
        />
        <DockItem
          icon={<Box className="h-4 w-4" />}
          label="Codebase X-Ray"
          badge={totalFiles}
          value="xray"
          active={section === "xray"}
          onClick={() => onSelectSection("xray")}
        />

        {section === "xray" && (
          <div className="kog-reveal relative mx-0.5 origin-left [&_button]:capitalize">
            <SegmentedControl<XrayTab>
              ariaLabel="Codebase X-Ray view"
              value={xrayTab}
              onChange={onSelectXrayTab}
              options={[
                { value: "city", label: "city" },
                { value: "hotspots", label: "hotspots" },
              ]}
            />
          </div>
        )}

        <DockItem
          icon={<MessageSquare className="h-4 w-4" />}
          label="Review Notes"
          badge={notesCount}
          value="notes"
          active={section === "notes"}
          onClick={() => onSelectSection("notes")}
        />

        <Separator orientation="vertical" className="mx-1 h-5" />

        <Button
          variant="ghost"
          size="md"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          className="relative gap-2 px-2.5"
        >
          <Search className="h-4 w-4" />
          <Kbd>⌘K</Kbd>
        </Button>
      </FloatingPanel>
    </nav>
  );
}

type IndicatorBox = { x: number; width: number; animate: boolean };

function useActiveIndicator(
  trackRef: React.RefObject<HTMLDivElement | null>,
  section: AppSection,
): IndicatorBox {
  const [box, setBox] = useState<IndicatorBox>({
    x: 0,
    width: 0,
    animate: false,
  });

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const active = track.querySelector<HTMLElement>(
        `[data-section="${section}"]`,
      );
      if (!active) return;
      setBox((prev) => ({
        x: active.offsetLeft,
        width: active.offsetWidth,
        animate: prev.width > 0,
      }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [trackRef, section]);

  return box;
}
