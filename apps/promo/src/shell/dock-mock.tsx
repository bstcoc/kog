import { Box, House, MessageSquare, Radar, Search } from "lucide-react";
import type { ReactNode } from "react";
import { mix, progress } from "../lib/motion";

type DockItem = { id: string; label: string; icon: ReactNode; badge?: number; width: number };

const ITEMS: DockItem[] = [
  { id: "home", label: "Home", icon: <House className="h-5 w-5" />, width: 124 },
  { id: "radar", label: "Review Radar", icon: <Radar className="h-5 w-5" />, badge: 8, width: 222 },
  { id: "xray", label: "Codebase X-Ray", icon: <Box className="h-5 w-5" />, badge: 128, width: 252 },
];

const TABS = ["city", "table", "hotspots"] as const;
const TAB_WIDTH = 96;
const GAP = 4;

export type DockState = {
  section: number;
  sectionMoveAt: number;
  tab: number;
  tabMoveAt: number;
  revealAt: number;
  pressAt: number;
};

function offsetOf(index: number): number {
  return ITEMS.slice(0, index).reduce((sum, item) => sum + item.width + GAP, 0);
}

export function DockMock({ frame, state }: { frame: number; state: DockState }) {
  const move = progress(frame, state.sectionMoveAt, 26);
  const from = Math.max(0, state.section - 1);
  const target = ITEMS[state.section];
  const source = ITEMS[from];
  const x = mix(offsetOf(from), offsetOf(state.section), move);
  const width = mix(source?.width ?? 0, target?.width ?? 0, move);
  const reveal = progress(frame, state.revealAt, 30);
  const tabMove = progress(frame, state.tabMoveAt, 22);
  const tabX = mix(Math.max(0, state.tab - 1), state.tab, tabMove) * TAB_WIDTH;
  const press = progress(frame, state.pressAt, 6) - progress(frame, state.pressAt + 6, 12);
  return (
    <div className="relative flex items-center gap-1 kog-floating rounded-[20px] p-2">
      <span className="absolute top-2 left-2 h-12 rounded-[14px] bg-foreground" style={{ width, transform: `translateX(${x}px)` }} />
      {ITEMS.map((item, index) => {
        const active = index === state.section && move > 0.5;
        const wasActive = index === from && move <= 0.5;
        const on = active || wasActive;
        return (
          <span
            key={item.id}
            className={`relative inline-flex h-12 items-center gap-2.5 px-4 text-[17px] font-medium ${on ? "text-background" : "text-muted-foreground"}`}
            style={{ width: item.width }}
          >
            {item.icon}
            {item.label}
            {item.badge !== undefined && (
              <span className={`rounded-md px-2 py-0.5 text-[14px] tabular-nums ${on ? "bg-background/15" : "bg-primary/12 text-primary"}`}>
                {item.badge}
              </span>
            )}
          </span>
        );
      })}
      <span className="relative overflow-hidden" style={{ width: reveal * (TAB_WIDTH * 3 + 8), opacity: reveal }}>
        <span className="relative mx-1 flex w-fit rounded-[14px] bg-muted p-1">
          <span className="absolute top-1 left-1 h-10 rounded-[11px] bg-background shadow-hairline" style={{ width: TAB_WIDTH, transform: `translateX(${tabX}px)` }} />
          {TABS.map((tab, index) => (
            <span
              key={tab}
              className={`relative inline-flex h-10 items-center justify-center text-[15px] font-medium capitalize ${index === state.tab ? "text-foreground" : "text-muted-foreground"}`}
              style={{ width: TAB_WIDTH }}
            >
              {tab}
            </span>
          ))}
        </span>
      </span>
      <span className="relative inline-flex h-12 items-center gap-2.5 px-4 text-[17px] font-medium text-muted-foreground">
        <MessageSquare className="h-5 w-5" />
        Review Notes
      </span>
      <span className="mx-1 h-6 w-px bg-border" />
      <span
        className="relative inline-flex h-12 items-center gap-2.5 rounded-[14px] px-3 text-muted-foreground"
        style={{ transform: `scale(${1 - press * 0.06})`, background: press > 0 ? "var(--muted)" : undefined }}
      >
        <Search className="h-5 w-5" />
        <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[15px] font-medium">⌘K</span>
      </span>
    </div>
  );
}
