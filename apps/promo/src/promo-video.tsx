import type { ComponentType } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Backdrop } from "./components/backdrop";
import { SCENE_OVERLAP, SceneShell } from "./components/scene-shell";
import { AgentScene } from "./scenes/agent-scene";
import { CityScene } from "./scenes/city-scene";
import { LogoIntro } from "./scenes/logo-intro";
import { OutroScene } from "./scenes/outro-scene";
import { PaletteScene } from "./scenes/palette-scene";
import { ProblemScene } from "./scenes/problem-scene";
import { RadarScene } from "./scenes/radar-scene";

type SceneEntry = { id: string; Scene: ComponentType; duration: number };

const SCENES: SceneEntry[] = [
  { id: "intro", Scene: LogoIntro, duration: 150 },
  { id: "problem", Scene: ProblemScene, duration: 250 },
  { id: "radar", Scene: RadarScene, duration: 470 },
  { id: "city", Scene: CityScene, duration: 470 },
  { id: "palette", Scene: PaletteScene, duration: 340 },
  { id: "agent", Scene: AgentScene, duration: 330 },
  { id: "outro", Scene: OutroScene, duration: 240 },
];

const TIMELINE = SCENES.reduce<{ entries: (SceneEntry & { from: number })[]; end: number }>(
  (acc, scene) => ({
    entries: [...acc.entries, { ...scene, from: acc.end }],
    end: acc.end + scene.duration - SCENE_OVERLAP,
  }),
  { entries: [], end: 0 },
);

export const PROMO_DURATION = TIMELINE.end + SCENE_OVERLAP;

export function PromoVideo() {
  return (
    <AbsoluteFill className="font-sans antialiased" style={{ fontFeatureSettings: '"cv11", "ss01"' }}>
      <Backdrop />
      {TIMELINE.entries.map(({ id, Scene, from, duration }) => (
        <Sequence key={id} from={from} durationInFrames={duration} name={id}>
          <SceneShell>
            <Scene />
          </SceneShell>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
