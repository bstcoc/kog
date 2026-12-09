import { CodeBlock } from "../components/code-block";
import { SectionHeading } from "../components/section-heading";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { INSTALL_STEPS } from "../lib/landing-data";

export function InstallSection() {
  const { install } = useLandingMessages();
  return (
    <section id="install" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading eyebrow={install.eyebrow} title={install.title}>
          {install.lead}
        </SectionHeading>
        <div className="landing-reveal mx-auto mt-10 flex max-w-xl flex-col gap-3">
          <CodeBlock lines={INSTALL_STEPS} label={install.copySteps} />
          <CodeBlock lines={["kog"]} label={install.copyRun} />
          <span className="text-center text-[13px] text-muted-foreground">{install.runHint}</span>
        </div>
      </div>
    </section>
  );
}
