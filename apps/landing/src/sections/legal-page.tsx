import { ArrowLeft } from "lucide-react";
import { AppLink } from "../components/app-link";
import { EyebrowBadge } from "../components/eyebrow-badge";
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
    <div id="top" className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-20">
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

      <article className="mt-16 flex flex-col">
        <EyebrowBadge className="self-start">{content.eyebrow}</EyebrowBadge>
        <h1 className="m-0 mt-5 text-[32px] leading-[1.05] font-semibold tracking-[-0.04em] text-foreground sm:text-[44px]">
          {content.title}
        </h1>
        <p className="m-0 mt-4 text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">{content.lead}</p>

        <div className="mt-14 flex flex-col gap-10">
          {content.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-3">
              <h2 className="m-0 text-[20px] font-semibold tracking-[-0.03em] text-foreground">{section.heading}</h2>
              <p className="m-0 text-[15px] leading-[1.7] text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
