import { AGENT_LOGOS } from "@kog/ui";
import { SectionHeading } from "../components/section-heading";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { AgentSession } from "../mocks/agent-session";

export function AgentsSection() {
  const { agents } = useLandingMessages();
  return (
    <section id="agents" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading eyebrow={agents.eyebrow} title={agents.title}>
          <span className="font-medium text-foreground">kog mcp</span> {agents.lead}
        </SectionHeading>
        <ul className="landing-reveal m-0 mt-10 flex list-none flex-wrap justify-center gap-x-8 gap-y-4 p-0">
          {AGENT_LOGOS.map((agent) => (
            <li key={agent.name} className="flex items-center gap-2.5 text-[14px] font-medium text-foreground">
              <img src={agent.src} alt="" className="h-5 w-5" />
              {agent.name}
            </li>
          ))}
        </ul>
        <div className="landing-reveal mx-auto mt-10 max-w-xl">
          <AgentSession />
        </div>
      </div>
    </section>
  );
}
