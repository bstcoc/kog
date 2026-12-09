import { KogLogo } from "@kog/ui";
import { GITHUB_URL } from "../lib/landing-data";
import { GithubMark } from "./github-mark";

const NAV = [
  { href: "#xray", label: "Codebase X-Ray" },
  { href: "#radar", label: "Review Radar" },
  { href: "#agents", label: "Agents" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" className="flex items-center gap-2 text-foreground no-underline" aria-label="KOG home">
          <KogLogo className="h-5 w-5" />
          <span className="text-[15px] font-semibold tracking-[-0.03em]">KOG</span>
        </a>
        <nav className="hidden items-center gap-1 rounded-full bg-muted p-1 md:flex" aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="landing-link rounded-full px-3.5 py-1 text-[13px] font-medium text-muted-foreground no-underline hover:bg-background hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <a
          href={GITHUB_URL}
          className="kog-btn inline-flex h-8 items-center gap-2 justify-self-end rounded-md border border-border bg-background px-3 text-[13px] font-medium text-foreground no-underline hover:bg-muted"
        >
          <GithubMark />
          GitHub
        </a>
      </div>
    </header>
  );
}
