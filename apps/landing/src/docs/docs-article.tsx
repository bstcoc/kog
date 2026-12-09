import { ArrowLeft, ArrowRight } from "lucide-react";
import { AppLink } from "../components/app-link";
import { useDocsMessages } from "../i18n/use-docs-messages";
import { docsHref, type DocsSlug } from "../lib/router";
import { DOCS_NAV } from "./docs-data";
import { DocsSectionExtras } from "./docs-section-extras";

type DocsArticleProps = {
  slug: DocsSlug;
};

export function DocsArticle({ slug }: DocsArticleProps) {
  const docs = useDocsMessages();
  const currentIndex = DOCS_NAV.findIndex((item) => item.slug === slug);
  const currentGroup = DOCS_NAV[currentIndex]?.group ?? "start";
  const prevItem = currentIndex > 0 ? DOCS_NAV[currentIndex - 1] : null;
  const nextItem = currentIndex < DOCS_NAV.length - 1 ? DOCS_NAV[currentIndex + 1] : null;
  const sections = docs.pages[slug];

  return (
    <article className="min-w-0 max-w-3xl">
      <div className="text-[12px] font-semibold tracking-[0.08em] text-primary uppercase">
        {docs.groups[currentGroup]}
      </div>
      <h1 className="mt-2 text-[clamp(2rem,4vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground">
        {docs.titles[slug]}
      </h1>
      <p className="mt-3 text-[16px] leading-[1.6] text-muted-foreground">{docs.leads[slug]}</p>

      {sections.length > 1 && (
        <nav aria-label={docs.onThisPage} className="mt-6 flex flex-wrap items-center gap-2 border-y border-border py-3">
          <span className="text-[12px] font-medium text-muted-foreground">{docs.onThisPage}:</span>
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="landing-link rounded-full bg-muted px-3 py-1 text-[12.5px] font-medium text-muted-foreground no-underline hover:text-foreground"
            >
              {section.heading}
            </a>
          ))}
        </nav>
      )}

      <div className="mt-8 space-y-10">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="space-y-4">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">{section.heading}</h2>
            <p className="text-[15px] leading-[1.7] text-muted-foreground">{section.body}</p>
            <DocsSectionExtras slug={slug} sectionId={section.id} />
            {section.note && (
              <div className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-[13.5px] leading-[1.6] text-foreground">
                {section.note}
              </div>
            )}
          </section>
        ))}
      </div>

      <nav className="mt-14 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2" aria-label={docs.navLabel}>
        <div>
          {prevItem && (
            <AppLink
              to={docsHref(prevItem.slug)}
              className="landing-link flex flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3 no-underline hover:bg-muted/50"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {docs.previous}
              </span>
              <span className="text-[14px] font-semibold text-foreground">{docs.titles[prevItem.slug]}</span>
            </AppLink>
          )}
        </div>
        <div>
          {nextItem && (
            <AppLink
              to={docsHref(nextItem.slug)}
              className="landing-link flex flex-col items-end gap-1 rounded-xl border border-border bg-card px-4 py-3 text-right no-underline hover:bg-muted/50"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                {docs.next}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-[14px] font-semibold text-foreground">{docs.titles[nextItem.slug]}</span>
            </AppLink>
          )}
        </div>
      </nav>
    </article>
  );
}
