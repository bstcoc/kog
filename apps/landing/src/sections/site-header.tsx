import { KogLogo, LanguageSwitcher } from "@kog/ui";
import { LlmsTrigger } from "../components/llms-trigger";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { GITHUB_URL } from "../lib/landing-data";
import { GithubMark } from "./github-mark";

export function SiteHeader() {
  const { header } = useLandingMessages();
  const nav = [
    { href: "#xray", label: "Codebase X-Ray" },
    { href: "#radar", label: "Review Radar" },
    { href: "#agents", label: header.agents },
  ];
  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <a href="#top" className="flex items-center gap-2 text-foreground no-underline" aria-label={header.home}>
          <KogLogo className="h-5 w-5" />
          <span className="text-[15px] font-semibold tracking-[-0.03em]">KOG</span>
        </a>
        <nav className="hidden items-center gap-1 rounded-full bg-muted p-1 lg:flex" aria-label={header.sections}>
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="landing-link rounded-full whitespace-nowrap px-3.5 py-1 text-[13px] font-medium text-muted-foreground no-underline hover:bg-background hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <LlmsTrigger />
          <LanguageSwitcher ariaLabel={header.language} className="h-8" />
          <a
            href={GITHUB_URL}
            aria-label="GitHub"
            className="kog-btn inline-flex h-8 items-center gap-2 rounded-md border border-border bg-background px-3 text-[13px] font-medium text-foreground no-underline hover:bg-muted"
          >
            <GithubMark />
            <span className="hidden lg:inline">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}
