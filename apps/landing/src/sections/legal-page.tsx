import { ArrowLeft } from "lucide-react";
import { AppLink } from "../components/app-link";
import { useLandingMessages } from "../i18n/use-landing-messages";
import type { LegalPageKind } from "../lib/router";

type LegalPageProps = {
  page: LegalPageKind;
};

const LEGAL_TABS: LegalPageKind[] = ["legal", "privacy", "security"];

export function LegalPage({ page }: LegalPageProps) {
  const { legalPages, footer } = useLandingMessages();
  const content = legalPages[page];

  return (
    <div id="top" className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AppLink
          to="/"
          className="landing-link inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground no-underline hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{legalPages.backHome}</span>
        </AppLink>

        <nav aria-label={legalPages.legal.eyebrow} className="flex items-center gap-1 rounded-full bg-muted p-1">
          {LEGAL_TABS.map((tab) => {
            const active = tab === page;
            return (
              <AppLink
                key={tab}
                to={`/${tab}`}
                aria-current={active ? "page" : undefined}
                className={`landing-link rounded-full px-3 py-1 text-[12.5px] font-medium no-underline ${
                  active ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {footer[tab]}
              </AppLink>
            );
          })}
        </nav>
      </div>

      <article className="mt-10">
        <div className="text-[12px] font-semibold tracking-[0.08em] text-primary uppercase">{content.eyebrow}</div>
        <h1 className="mt-2 text-[clamp(2rem,4vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground">
          {content.title}
        </h1>
        <p className="mt-3 text-[16px] leading-[1.6] text-muted-foreground">{content.lead}</p>

        <div className="mt-10 space-y-8 border-t border-border pt-8">
          {content.sections.map((section) => (
            <section key={section.heading} className="space-y-2.5">
              <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">{section.heading}</h2>
              <p className="text-[15px] leading-[1.7] text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
