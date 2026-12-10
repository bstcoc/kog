import { Card } from "@kog/ui";
import { lazy, Suspense } from "react";
import { SectionHeading } from "../components/section-heading";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { CityLegend } from "../mocks/city-legend";
import { HotspotCard } from "../mocks/hotspot-card";

const CityCanvas = lazy(() =>
  import("../city/city-canvas").then((module) => ({ default: module.CityCanvas })),
);

export function XraySection() {
  const { xray } = useLandingMessages();
  return (
    <section id="xray" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
      <SectionHeading eyebrow="Codebase X-Ray" title={xray.title}>
        {xray.lead}
      </SectionHeading>
      <div className="landing-reveal relative mt-14 h-[440px] overflow-hidden rounded-lg border border-border sm:h-[540px]">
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
        {xray.signals.map((signal, index) => (
          <Card key={signal.name} asChild className="bg-background">
            <li className="flex flex-col gap-1.5 p-4">
              <span className="text-[12px] font-medium text-muted-foreground tabular-nums">0{index + 1}</span>
              <span className="text-[14px] font-medium text-foreground">{signal.name}</span>
              <span className="text-[13px] leading-relaxed text-muted-foreground">{signal.detail}</span>
            </li>
          </Card>
        ))}
      </ul>
      </div>
    </section>
  );
}
