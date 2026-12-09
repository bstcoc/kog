import { ArrowUp } from "lucide-react";
import { lazy, Suspense } from "react";
import { useLandingMessages } from "../i18n/use-landing-messages";

const CitySkyline = lazy(() =>
  import("../city/city-skyline").then((module) => ({ default: module.CitySkyline })),
);

export function SiteFooter() {
  const { footer } = useLandingMessages();
  return (
    <footer className="landing-reveal pt-24">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 text-[13px] text-muted-foreground sm:px-8">
        <span>{footer.license}</span>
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
