import { Alert, Card } from "@kog/ui";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AppLink } from "../components/app-link";
import { EyebrowBadge } from "../components/eyebrow-badge";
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
    <article className="flex min-w-0 max-w-3xl flex-col">
      <EyebrowBadge className="self-start">{docs.groups[currentGroup]}</EyebrowBadge>
      <h1 className="m-0 mt-5 text-[32px] leading-[1.05] font-semibold tracking-[-0.04em] text-foreground sm:text-[40px]">
        {docs.titles[slug]}
      </h1>
      <p className="m-0 mt-4 text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">{docs.leads[slug]}</p>

      {sections.length > 1 && (
        <nav aria-label={docs.onThisPage} className="mt-8 flex flex-wrap items-center gap-1.5">
          <span className="mr-1.5 text-[13px] font-medium text-foreground">{docs.onThisPage}</span>
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="landing-link rounded-full px-3 py-1 text-[13px] font-medium text-muted-foreground no-underline hover:bg-muted hover:text-foreground"
            >
              {section.heading}
            </a>
          ))}
        </nav>
      )}

      <div className="mt-14 flex flex-col gap-12">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="flex scroll-mt-24 flex-col gap-4">
            <h2 className="m-0 text-[22px] font-semibold tracking-[-0.03em] text-foreground">{section.heading}</h2>
            <p className="m-0 text-[15px] leading-[1.7] text-muted-foreground">{section.body}</p>
            <DocsSectionExtras slug={slug} sectionId={section.id} />
            {section.note && (
              <Alert role="note" className="leading-[1.6]">
                {section.note}
              </Alert>
            )}
          </section>
        ))}
      </div>

      <nav className="mt-20 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label={docs.navLabel}>
        <div>
          {prevItem && (
            <Card asChild className="bg-background hover:bg-muted">
              <AppLink
                to={docsHref(prevItem.slug)}
                className="kog-btn flex flex-col gap-1 px-4 py-3.5 no-underline"
              >
                <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {docs.previous}
                </span>
                <span className="text-[14px] font-semibold text-foreground">{docs.titles[prevItem.slug]}</span>
              </AppLink>
            </Card>
          )}
        </div>
        <div>
          {nextItem && (
            <Card asChild className="bg-background hover:bg-muted">
              <AppLink
                to={docsHref(nextItem.slug)}
                className="kog-btn flex flex-col items-end gap-1 px-4 py-3.5 text-right no-underline"
              >
                <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                  {docs.next}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[14px] font-semibold text-foreground">{docs.titles[nextItem.slug]}</span>
              </AppLink>
            </Card>
          )}
        </div>
      </nav>
    </article>
  );
}
