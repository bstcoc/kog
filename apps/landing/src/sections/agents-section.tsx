import { AGENT_LOGOS } from "@kog/ui";
import { SectionHeading } from "../components/section-heading";
import { AgentSession } from "../mocks/agent-session";

export function AgentsSection() {
  return (
    <section id="agents">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading eyebrow="Built-in MCP server" title="Your agents read the same map.">
          <span className="font-medium text-foreground">kog mcp</span> gives your agent the Risk Scores and the Review
          Notes you leave in the UI.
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
