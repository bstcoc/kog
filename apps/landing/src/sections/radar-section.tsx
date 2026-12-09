import { ArrowRight } from "lucide-react";
import { SectionHeading } from "../components/section-heading";
import { WindowFrame } from "../components/window-frame";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { ALPHABETICAL_FILES, CHANGED_FILES } from "../lib/landing-data";
import { DiffStatRow } from "../mocks/diff-stat-row";
import { RankedRow } from "../mocks/ranked-row";

export function RadarSection() {
  const { radar } = useLandingMessages();
  return (
    <section id="radar" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading eyebrow="Review Radar" title={radar.title}>
          {radar.lead}
        </SectionHeading>
        <div className="landing-reveal mt-12 grid items-center gap-5 lg:grid-cols-[1fr_auto_1fr]">
          <WindowFrame title="git diff --stat">
            <ul className="m-0 list-none p-0 py-1">
              {ALPHABETICAL_FILES.map((file) => (
                <DiffStatRow key={file.path} file={file} />
              ))}
            </ul>
          </WindowFrame>
          <span className="mx-auto inline-flex h-9 w-9 rotate-90 items-center justify-center rounded-full border border-border text-muted-foreground lg:rotate-0">
            <ArrowRight className="h-4 w-4" />
          </span>
          <WindowFrame title="kog · Review Radar">
            <ul className="m-0 flex list-none flex-col p-1.5">
              {CHANGED_FILES.map((file, index) => (
                <RankedRow
                  key={file.path}
                  file={file}
                  reason={radar.reasons[index] ?? file.reason}
                  selected={index === 0}
                />
              ))}
            </ul>
          </WindowFrame>
        </div>
      </div>
    </section>
  );
}
