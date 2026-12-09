import { Bot } from "lucide-react";
import { AppLink } from "../components/app-link";
import { useDocsMessages } from "../i18n/use-docs-messages";
import { GITHUB_URL } from "../lib/landing-data";
import { docsHref, type DocsSlug } from "../lib/router";
import { DOCS_NAV, type DocsGroupId } from "./docs-data";

const GROUPS: DocsGroupId[] = ["start", "learn", "reference"];

type DocsSidebarProps = {
  activeSlug: DocsSlug;
};

export function DocsSidebar({ activeSlug }: DocsSidebarProps) {
  const docs = useDocsMessages();

  return (
    <aside className="lg:sticky lg:top-20 lg:self-start">
      <nav aria-label={docs.navLabel}>
        <div className="flex gap-1.5 overflow-x-auto pb-3 lg:hidden">
          {DOCS_NAV.map((item) => {
            const active = item.slug === activeSlug;
            return (
              <AppLink
                key={item.slug}
                to={docsHref(item.slug)}
                aria-current={active ? "page" : undefined}
                className={`landing-link shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium no-underline ${
                  active
                    ? "bg-foreground text-background"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {docs.titles[item.slug]}
              </AppLink>
            );
          })}
        </div>

        <div className="hidden space-y-6 lg:block">
        {GROUPS.map((group) => (
          <div key={group}>
            <div className="mb-2 px-2.5 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {docs.groups[group]}
            </div>
            <ul className="space-y-0.5">
              {DOCS_NAV.filter((item) => item.group === group).map((item) => {
                const active = item.slug === activeSlug;
                return (
                  <li key={item.slug}>
                    <AppLink
                      to={docsHref(item.slug)}
                      aria-current={active ? "page" : undefined}
                      className={`landing-link block rounded-lg px-2.5 py-1.5 text-[13.5px] no-underline ${
                        active
                          ? "bg-muted font-semibold text-foreground"
                          : "font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      }`}
                    >
                      {docs.titles[item.slug]}
                    </AppLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div className="border-t border-border pt-4">
          <ul className="space-y-1 text-[13px]">
            <li>
              <a
                href="/llms.txt"
                className="landing-link inline-flex items-center gap-1.5 px-2.5 py-1 text-muted-foreground no-underline hover:text-foreground"
              >
                <Bot aria-hidden="true" className="h-3.5 w-3.5" />
                <span>llms.txt</span>
              </a>
            </li>
            <li>
              <a
                href={GITHUB_URL}
                className="landing-link block px-2.5 py-1 text-muted-foreground no-underline hover:text-foreground"
              >
                GitHub
              </a>
            </li>
          </ul>
        </div>
        </div>
      </nav>
    </aside>
  );
}
