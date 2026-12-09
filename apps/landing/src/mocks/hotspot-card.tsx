import { FloatingPanel, RiskBadge } from "@kog/ui";
import { useLandingMessages } from "../i18n/use-landing-messages";

export function HotspotCard() {
  const { xray } = useLandingMessages();
  return (
    <FloatingPanel className="flex max-w-[calc(100vw-4rem)] flex-col gap-1 rounded-xl px-3.5 py-2.5">
      <span className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">src/auth/session-store.ts</span>
        <RiskBadge tier="high" score={87} />
      </span>
      <span className="text-[12px] text-muted-foreground">{xray.hotspotMeta}</span>
    </FloatingPanel>
  );
}
