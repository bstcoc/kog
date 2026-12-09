import { CodeBlock } from "../components/code-block";
import { SectionHeading } from "../components/section-heading";
import { INSTALL_STEPS } from "../lib/landing-data";

export function InstallSection() {
  return (
    <section id="install">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading eyebrow="Install" title="Local. Deterministic. One binary.">
          No account, no cloud, no LLM. Builds from source with Bun and Rust.
        </SectionHeading>
        <div className="landing-reveal mx-auto mt-10 flex max-w-xl flex-col gap-3">
          <CodeBlock lines={INSTALL_STEPS} label="Copy install steps" />
          <CodeBlock lines={["kog"]} label="Copy run command" />
          <span className="text-center text-[13px] text-muted-foreground">Run it in any git repo.</span>
        </div>
      </div>
    </section>
  );
}
