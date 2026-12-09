import { KogLogo, LanguageSwitcher } from "@kog/ui";
import { BookOpen } from "lucide-react";
import { AppLink } from "../components/app-link";
import { HEADER_ACTION_CLASS, HEADER_ACTION_IDLE_CLASS } from "../components/header-action-class";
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
    { to: "/#xray", label: "Codebase X-Ray" },
    { to: "/#radar", label: "Review Radar" },
    { to: "/#agents", label: header.agents },
  ];

  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-xl">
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
              className="landing-link rounded-full whitespace-nowrap px-3.5 py-1 text-[13px] font-medium text-muted-foreground no-underline hover:bg-background hover:text-foreground"
            >
              {item.label}
            </AppLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 justify-self-end">
          <AppLink
            to="/docs"
            aria-current={isDocs ? "page" : undefined}
            className={`${HEADER_ACTION_CLASS} ${isDocs ? "bg-muted text-foreground" : HEADER_ACTION_IDLE_CLASS}`}
          >
            <BookOpen aria-hidden="true" className="h-4 w-4" />
            <span>{header.docs}</span>
          </AppLink>
          <LlmsTrigger />
          <span aria-hidden="true" className="mx-1.5 hidden h-4 w-px bg-border sm:block" />
          <LanguageSwitcher ariaLabel={header.language} className="h-8" />
          <a
            href={GITHUB_URL}
            aria-label="GitHub"
            className="kog-btn ml-1 inline-flex h-8 items-center gap-2 rounded-md border border-border bg-background px-3 text-[13px] font-medium text-foreground no-underline hover:bg-muted"
          >
            <GithubMark />
            <span className="hidden lg:inline">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}
