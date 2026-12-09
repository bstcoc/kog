import { GITHUB_URL } from "../lib/landing-data";
import { GithubMark } from "./github-mark";

export function HeroSection() {
  return (
    <section id="top" className="mx-auto flex max-w-6xl flex-col items-center px-5 pt-16 pb-4 text-center sm:px-8 sm:pt-24">
      <h1 className="landing-rise m-0 max-w-3xl text-[40px] leading-[1.02] font-semibold tracking-[-0.045em] text-foreground [--rise:12px] sm:text-[64px]">
        Know what&rsquo;s risky before you merge.
      </h1>
      <p className="landing-rise m-0 mt-5 max-w-xl text-[17px] leading-relaxed text-muted-foreground [--delay:80ms] [--rise:8px]">
        KOG ranks every change by risk and maps your repo as a city. Local, deterministic, one binary.
      </p>
      <div className="landing-rise mt-8 flex flex-wrap justify-center gap-3 [--delay:140ms] [--rise:6px]">
        <a
          href="#install"
          className="kog-btn inline-flex h-11 items-center rounded-lg bg-primary px-5 text-[14px] font-medium text-primary-foreground no-underline hover:opacity-92"
        >
          Install KOG
        </a>
        <a
          href={GITHUB_URL}
          className="kog-btn inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-background px-5 text-[14px] font-medium text-foreground no-underline hover:bg-muted"
        >
          <GithubMark />
          GitHub
        </a>
      </div>
    </section>
  );
}
