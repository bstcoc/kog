import type { DocsSlug } from "../lib/router";
import { DocsArticle } from "./docs-article";
import { DocsSidebar } from "./docs-sidebar";

type DocsPageProps = {
  slug: DocsSlug;
};

export function DocsPage({ slug }: DocsPageProps) {
  return (
    <div id="top" className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        <DocsSidebar activeSlug={slug} />
        <DocsArticle slug={slug} />
      </div>
    </div>
  );
}
