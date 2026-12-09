import { FloatingPanel } from "@kog/ui";
import { useLandingMessages } from "../i18n/use-landing-messages";

export function CityLegend() {
  const { xray } = useLandingMessages();
  return (
    <FloatingPanel className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-3.5 py-2.5 text-[12px] text-muted-foreground">
      <span className="flex items-center gap-2">
        {xray.legendRisk}
        <span className="bg-risk-ramp h-1.5 w-20 rounded-full" />
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
        {xray.legendInDiff}
      </span>
      <span>{xray.legendHeight}</span>
    </FloatingPanel>
  );
}
