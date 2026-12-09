import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AgentSession } from "../agent/agent-session";
import { OnboardPillMock } from "../agent/onboard-pill-mock";
import { Headline } from "../components/headline";
import { Stage } from "../components/stage";
import { HotspotList } from "../agent/hotspot-list";

export function AgentScene() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  return (
    <AbsoluteFill className="items-center justify-center gap-12">
      <Headline eyebrow="Built-in MCP server" title="Your agents read the same map." start={6} />
      <Stage width={portrait ? 700 : 1440} height={portrait ? 1000 : 560} heightShare={0.62}>
        <div className={`flex h-full ${portrait ? "flex-col items-center gap-10" : "items-center justify-between"}`}>
          <div className="flex flex-col items-center gap-12">
            <OnboardPillMock frame={frame} start={20} clickAt={84} />
            <HotspotList frame={frame} start={40} />
          </div>
          <AgentSession frame={frame} start={118} />
        </div>
      </Stage>
    </AbsoluteFill>
  );
}
