import { Button, KogLogo, LanguageSwitcher, Separator } from "@kog/ui";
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
    { to: "/#xray", label: "Codebase X-Ray" },
    { to: "/#radar", label: "Review Radar" },
    { to: "/#agents", label: header.agents },
  ];

  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto grid h-14 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <AppLink to="/" className="flex items-center gap-2 justify-self-start text-foreground no-underline" aria-label={header.home}>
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
          <Button
            variant="ghost"
            size="sm"
            asChild
            className={`px-2.5 no-underline ${isDocs ? "bg-muted text-foreground" : ""}`}
          >
            <AppLink to="/docs" aria-current={isDocs ? "page" : undefined}>
              <span>{header.docs}</span>
            </AppLink>
          </Button>
          <LlmsTrigger />
          <Separator orientation="vertical" className="mx-1.5 hidden h-4 sm:block" />
          <LanguageSwitcher ariaLabel={header.language} className="h-8" />
          <Button variant="outline" size="icon" asChild className="ml-1 no-underline">
            <a href={GITHUB_URL} aria-label="GitHub">
              <GithubMark className="h-4 w-4 shrink-0" />
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
