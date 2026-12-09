import { KogLogo, LanguageSwitcher } from "@kog/ui";
import { BookOpen } from "lucide-react";
import { AppLink } from "../components/app-link";
import { LlmsTrigger } from "../components/llms-trigger";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { GITHUB_URL } from "../lib/landing-data";
import { useRouter } from "../lib/router-context";
import { GithubMark } from "./github-mark";

export function SiteHeader() {
  const { header } = useLandingMessages();
  const { route } = useRouter();
  const isDocs = route.kind === "docs";

  const nav = [
    { to: "/#xray", label: "Codebase X-Ray", active: false },
    { to: "/#radar", label: "Review Radar", active: false },
    { to: "/#agents", label: header.agents, active: false },
    { to: "/docs", label: header.docs, active: isDocs },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <AppLink to="/" className="flex items-center gap-2 text-foreground no-underline" aria-label={header.home}>
          <KogLogo className="h-5 w-5" />
          <span className="text-[15px] font-semibold tracking-[-0.03em]">KOG</span>
        </AppLink>
        <nav className="hidden items-center gap-1 rounded-full bg-muted p-1 lg:flex" aria-label={header.sections}>
          {nav.map((item) => (
            <AppLink
              key={item.to}
              to={item.to}
              aria-current={item.active ? "page" : undefined}
              className={`landing-link rounded-full whitespace-nowrap px-3.5 py-1 text-[13px] font-medium no-underline ${
                item.active
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:bg-background hover:text-foreground"
              }`}
            >
              {item.label}
            </AppLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <AppLink
            to="/docs"
            aria-current={isDocs ? "page" : undefined}
            className={`kog-btn inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-[13px] font-medium no-underline lg:hidden ${
              isDocs
                ? "bg-muted text-foreground"
                : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{header.docs}</span>
          </AppLink>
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
