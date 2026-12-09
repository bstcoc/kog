import { lazy, Suspense } from "react";
import { SectionHeading } from "../components/section-heading";
import { RISK_SIGNALS } from "../lib/landing-data";
import { CityLegend } from "../mocks/city-legend";
import { HotspotCard } from "../mocks/hotspot-card";

const CityCanvas = lazy(() =>
  import("../city/city-canvas").then((module) => ({ default: module.CityCanvas })),
);

export function XraySection() {
  return (
    <section id="xray">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
      <SectionHeading eyebrow="Codebase X-Ray" title="Your whole repo, as a city.">
        Districts are folders. Height is churn. Color is risk. Switch to the sortable Table or the Hotspots list
        when you want numbers.
      </SectionHeading>
      <div className="landing-reveal relative mt-14 h-[440px] overflow-hidden rounded-3xl border border-border sm:h-[540px]">
        <Suspense fallback={null}>
          <CityCanvas />
        </Suspense>
        <div className="pointer-events-none absolute top-4 left-4">
          <HotspotCard />
        </div>
        <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex justify-start">
          <CityLegend />
        </div>
      </div>
      <ul className="landing-reveal m-0 mt-10 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5">
        {RISK_SIGNALS.map((signal, index) => (
          <li key={signal.name} className="flex flex-col gap-1.5 rounded-xl border border-border bg-background p-4">
            <span className="text-[12px] font-medium text-muted-foreground tabular-nums">0{index + 1}</span>
            <span className="text-[14px] font-medium text-foreground">{signal.name}</span>
            <span className="text-[13px] leading-relaxed text-muted-foreground">{signal.detail}</span>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
