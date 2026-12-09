import { Tooltip } from "@kog/ui";
import { ArrowUp, Sparkles } from "lucide-react";
import { lazy, Suspense } from "react";
import { useLandingMessages } from "../i18n/use-landing-messages";

const CitySkyline = lazy(() =>
  import("../city/city-skyline").then((module) => ({ default: module.CitySkyline })),
);

export function SiteFooter() {
  const { footer, llms } = useLandingMessages();
  return (
    <footer className="landing-reveal pt-24">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 text-[13px] text-muted-foreground sm:px-8">
        <div className="flex items-center gap-4">
          <span>{footer.license}</span>
          <Tooltip content={llms.tooltip} side="top">
            <a
              href="/llms.txt"
              className="landing-link inline-flex items-center gap-1.5 text-muted-foreground no-underline hover:text-foreground"
            >
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{llms.title}</span>
            </a>
          </Tooltip>
        </div>
        <a href="#top" className="landing-link inline-flex items-center gap-1.5 font-medium text-foreground no-underline hover:text-primary">
          {footer.top}
          <ArrowUp className="h-3.5 w-3.5" />
        </a>
      </div>
      <Suspense fallback={<div className="mt-12 h-56 sm:h-[18vw]" />}>
        <div className="mt-12">
          <CitySkyline />
        </div>
      </Suspense>
    </footer>
  );
}
