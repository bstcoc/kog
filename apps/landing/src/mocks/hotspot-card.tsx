import { FloatingPanel, RiskBadge } from "@kog/ui";

export function HotspotCard() {
  return (
    <FloatingPanel className="flex max-w-[calc(100vw-4rem)] flex-col gap-1 rounded-xl px-3.5 py-2.5">
      <span className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">src/auth/session-store.ts</span>
        <RiskBadge tier="high" score={87} />
      </span>
      <span className="text-[12px] text-muted-foreground">24 commits in 90 days · 812 LOC · no paired test</span>
    </FloatingPanel>
  );
}
