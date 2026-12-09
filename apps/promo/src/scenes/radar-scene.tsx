import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppWindow } from "../components/app-window";
import { Headline } from "../components/headline";
import { Stage } from "../components/stage";
import { pop } from "../lib/motion";
import { RadarDetailPanel } from "../radar/radar-detail-panel";
import { RadarList } from "../radar/radar-list";

export function RadarScene() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill className="items-center justify-center gap-12">
      <Headline eyebrow="Review Radar" title="Ranked by risk. Every reason auditable." start={6} />
      <Stage width={1600} height={800} heightShare={0.66}>
        <div className="h-full w-full" style={pop(frame, 2, 40)}>
          <AppWindow title="kog · Review Radar">
            <div className="grid h-full grid-cols-[620px_1fr]">
              <RadarList frame={frame} />
              <RadarDetailPanel frame={frame} />
            </div>
          </AppWindow>
        </div>
      </Stage>
    </AbsoluteFill>
  );
}
