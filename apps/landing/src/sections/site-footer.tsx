import { Tooltip } from "@kog/ui";
import { ArrowUp, Bot } from "lucide-react";
import { lazy, Suspense } from "react";
import { AppLink } from "../components/app-link";
import { useLandingMessages } from "../i18n/use-landing-messages";

const CitySkyline = lazy(() =>
  import("../city/city-skyline").then((module) => ({ default: module.CitySkyline })),
);

export function SiteFooter() {
  const { footer, llms } = useLandingMessages();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="landing-reveal pt-24">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-[13px] text-muted-foreground sm:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span>{footer.license}</span>
          <AppLink to="/docs" className="landing-link text-muted-foreground no-underline hover:text-foreground">
            {footer.docs}
          </AppLink>
          <Tooltip content={llms.tooltip} side="top">
            <a
              href="/llms.txt"
              className="landing-link inline-flex items-center gap-1.5 text-muted-foreground no-underline hover:text-foreground"
            >
              <Bot aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{llms.title}</span>
            </a>
          </Tooltip>
          <span aria-hidden="true" className="text-border">
            ·
          </span>
          <AppLink to="/legal" className="landing-link text-muted-foreground no-underline hover:text-foreground">
            {footer.legal}
          </AppLink>
          <AppLink to="/privacy" className="landing-link text-muted-foreground no-underline hover:text-foreground">
            {footer.privacy}
          </AppLink>
          <AppLink to="/security" className="landing-link text-muted-foreground no-underline hover:text-foreground">
            {footer.security}
          </AppLink>
        </div>
        <button
          type="button"
          onClick={scrollToTop}
          className="landing-link inline-flex cursor-pointer items-center gap-1.5 font-medium text-foreground hover:text-primary"
        >
          {footer.top}
          <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
      <Suspense fallback={<div className="mt-12 h-56 sm:h-[18vw]" />}>
        <div className="mt-12">
          <CitySkyline />
        </div>
      </Suspense>
    </footer>
  );
}
