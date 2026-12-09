import { AbsoluteFill, useCurrentFrame } from "remotion";
import { KogMark } from "../components/kog-mark";
import { pop, rise } from "../lib/motion";

const PILLARS = ["Local", "Deterministic", "Zero LLMs", "One Rust binary"];

export function OutroScene() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill className="items-center justify-center">
      <div className="flex flex-col items-center gap-9 text-center">
        <div className="flex items-center gap-7">
          <KogMark frame={frame} start={2} size={112} />
          <span className="text-[110px] leading-none font-semibold tracking-[-0.05em]" style={rise(frame, 22, 18)}>
            KOG
          </span>
        </div>
        <h1 className="m-0 text-[64px] font-semibold tracking-[-0.035em] text-foreground" style={rise(frame, 40, 22)}>
          Know what&apos;s risky before you merge.
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {PILLARS.map((pillar, index) => (
            <span
              key={pillar}
              className="rounded-full border border-border bg-card px-5 py-2 text-[22px] text-muted-foreground"
              style={rise(frame, 62 + index * 5, 12, 30)}
            >
              {pillar}
            </span>
          ))}
        </div>
        <div
          className="mt-4 inline-flex items-center gap-4 rounded-2xl bg-foreground px-7 py-4 text-[28px] font-medium text-background"
          style={pop(frame, 96)}
        >
          <span className="text-background/50">$</span>
          kog
          <span className="text-[20px] text-background/60">in any git repo</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
