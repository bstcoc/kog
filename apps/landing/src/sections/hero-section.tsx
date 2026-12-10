import { Button } from "@kog/ui";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { GITHUB_URL } from "../lib/landing-data";
import { GithubMark } from "./github-mark";

export function HeroSection() {
  const { hero } = useLandingMessages();
  return (
    <section id="top" className="mx-auto flex max-w-6xl flex-col items-center px-5 pt-16 pb-4 text-center sm:px-8 sm:pt-24">
      <h1 className="landing-rise m-0 max-w-3xl text-[40px] leading-[1.02] font-semibold tracking-[-0.045em] text-foreground [--rise:12px] sm:text-[64px]">
        {hero.title}
      </h1>
      <p className="landing-rise m-0 mt-5 max-w-xl text-[17px] leading-relaxed text-muted-foreground [--delay:80ms] [--rise:8px]">
        {hero.lead}
      </p>
      <div className="landing-rise mt-8 flex flex-wrap justify-center gap-3 [--delay:140ms] [--rise:6px]">
        <Button asChild className="h-11 rounded-lg px-5 text-[14px] no-underline">
          <a href="#install">{hero.install}</a>
        </Button>
        <Button variant="outline" asChild className="h-11 gap-2 rounded-lg px-5 text-[14px] no-underline">
          <a href={GITHUB_URL}>
            <GithubMark />
            GitHub
          </a>
        </Button>
      </div>
    </section>
  );
}
