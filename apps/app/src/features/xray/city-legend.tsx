import { FloatingPanel, Separator } from "@kog/ui";

export function CityLegend() {
  return (
    <FloatingPanel className="pointer-events-none absolute bottom-24 left-5 z-10 hidden items-center gap-4 px-4 py-2.5 text-xs text-muted-foreground md:flex">
      <span className="flex items-center gap-2.5">
        Risk
        <span className="h-2 w-24 rounded-full bg-risk-ramp" />
      </span>
      <Separator orientation="vertical" className="h-4" />
      <span className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
        In current diff
      </span>
      <Separator orientation="vertical" className="h-4" />
      <span>Height = 90-day churn</span>
    </FloatingPanel>
  );
}
