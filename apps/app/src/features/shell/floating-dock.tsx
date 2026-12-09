import { Kbd } from "@kog/ui";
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
      <div
        ref={trackRef}
        className="pointer-events-auto relative flex items-center gap-1 kog-floating rounded-2xl p-1.5"
      >
        <span
          aria-hidden="true"
          className={`absolute top-1.5 left-0 h-9 rounded-xl bg-foreground ${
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
          <div
            role="group"
            aria-label="Codebase X-Ray view"
            className="kog-reveal relative mx-0.5 flex origin-left items-center gap-0.5 rounded-xl bg-muted/90 p-0.5"
          >
            {(["city", "table", "hotspots"] as const).map((tab) => {
              const active = xrayTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectXrayTab(tab)}
                  className={`kog-btn h-7 cursor-pointer rounded-lg px-2.5 text-xs font-medium capitalize ${
                    active
                      ? "bg-white text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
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

        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />

        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          className="kog-btn relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-2.5 text-[13px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Search className="h-4 w-4" />
          <Kbd>⌘K</Kbd>
        </button>
      </div>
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
