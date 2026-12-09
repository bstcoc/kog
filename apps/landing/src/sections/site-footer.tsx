import { KogLogo } from "@kog/ui";
import { ArrowUp, Bot } from "lucide-react";
import { lazy, Suspense } from "react";
import { AppLink } from "../components/app-link";
import { FooterLink } from "../components/footer-link";
import { FooterLinkGroup } from "../components/footer-link-group";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { GITHUB_URL } from "../lib/landing-data";
import { GithubMark } from "./github-mark";

const CitySkyline = lazy(() =>
  import("../city/city-skyline").then((module) => ({ default: module.CitySkyline })),
);

export function SiteFooter() {
  const { footer, header, hero, llms } = useLandingMessages();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="landing-reveal pt-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
            <AppLink to="/" className="flex items-center gap-2 text-foreground no-underline" aria-label={header.home}>
              <KogLogo className="h-5 w-5" />
              <span className="text-[15px] font-semibold tracking-[-0.03em]">KOG</span>
            </AppLink>
            <p className="m-0 max-w-[16rem] text-[13px] leading-relaxed text-muted-foreground">{hero.title}</p>
          </div>
          <FooterLinkGroup title={footer.product}>
            <FooterLink to="/#xray">Codebase X-Ray</FooterLink>
            <FooterLink to="/#radar">Review Radar</FooterLink>
            <FooterLink to="/#agents">{header.agents}</FooterLink>
          </FooterLinkGroup>
          <FooterLinkGroup title={footer.resources}>
            <FooterLink to="/docs">{footer.docs}</FooterLink>
            <FooterLink to="/llms.txt" external>
              <Bot aria-hidden="true" className="h-3.5 w-3.5" />
              {llms.title}
            </FooterLink>
            <FooterLink to={GITHUB_URL} external>
              <GithubMark className="h-3.5 w-3.5" />
              GitHub
            </FooterLink>
          </FooterLinkGroup>
          <FooterLinkGroup title={footer.legalGroup}>
            <FooterLink to="/legal">{footer.legal}</FooterLink>
            <FooterLink to="/privacy">{footer.privacy}</FooterLink>
            <FooterLink to="/security">{footer.security}</FooterLink>
          </FooterLinkGroup>
        </div>
        <div className="mt-14 flex items-center justify-between gap-4 border-t border-border pt-6 text-[13px] text-muted-foreground">
          <span>{footer.license}</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="kog-btn inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {footer.top}
            <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <Suspense fallback={<div className="mt-16 h-56 sm:h-[18vw]" />}>
        <div className="mt-16">
          <CitySkyline />
        </div>
      </Suspense>
    </footer>
  );
}
