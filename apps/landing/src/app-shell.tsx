import { useEffect } from "react";
import { DocsPage } from "./docs/docs-page";
import { useDocsMessages } from "./i18n/use-docs-messages";
import { useLandingMessages } from "./i18n/use-landing-messages";
import { canonicalPath, SITE_ORIGIN } from "./lib/router";
import { useRouter } from "./lib/router-context";
import { useRevealOnScroll } from "./lib/use-reveal-on-scroll";
import { HomePage } from "./sections/home-page";
import { LegalPage } from "./sections/legal-page";
import { SiteFooter } from "./sections/site-footer";
import { SiteHeader } from "./sections/site-header";

export function AppShell() {
  const { route } = useRouter();
  const { title, pageTitles } = useLandingMessages();
  const docs = useDocsMessages();

  useRevealOnScroll();

  useEffect(() => {
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath(route)}`;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute("href", canonicalUrl);
    document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute("content", canonicalUrl);

    if (route.kind === "home") {
      document.title = title;
      return;
    }
    if (route.kind === "docs") {
      document.title = `${docs.titles[route.slug]} — ${pageTitles.docs}`;
      return;
    }
    document.title = pageTitles[route.page];
  }, [route, title, pageTitles, docs]);

  return (
    <>
      <SiteHeader />
      <main>
        {route.kind === "home" && <HomePage />}
        {route.kind === "docs" && <DocsPage slug={route.slug} />}
        {route.kind === "legal" && <LegalPage page={route.page} />}
      </main>
      <SiteFooter />
    </>
  );
}
