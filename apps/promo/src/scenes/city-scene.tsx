import { RiskBadge } from "@kog/ui";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CityCanvas } from "../city/city-canvas";
import { cameraAt, riseFactor, tallestHotBuilding } from "../city/city-model";
import { Headline } from "../components/headline";
import { pop } from "../lib/motion";
import { Legend } from "../city/city-legend";

const CARD_START = 280;

function hotspotAnchor(frame: number, width: number, height: number): { x: number; y: number } {
  const building = tallestHotBuilding();
  if (!building) return { x: width / 2, y: height / 2 };
  const top = building.height * riseFactor(frame, building.district) + 0.2;
  const point = new THREE.Vector3(building.x, top, building.z).project(cameraAt(frame, width / height));
  return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
}

export function CityScene() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const anchor = hotspotAnchor(frame, width, height);
  const portrait = height > width;
  return (
    <AbsoluteFill>
      <CityCanvas frame={frame} width={width} height={height} />
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, var(--background) 0%, color-mix(in oklch, var(--background) 85%, transparent) 22%, transparent 42%)" }}
      />
      <AbsoluteFill className="items-center" style={{ paddingTop: portrait ? 120 : 76 }}>
        <Headline
          eyebrow="Codebase X-Ray"
          title="Your whole repo, as a city."
          subtitle="Districts are folders. Height is churn. Color is risk."
          start={10}
        />
      </AbsoluteFill>
      <div
        className="absolute"
        style={{ left: anchor.x, top: anchor.y, transform: "translate(-50%, calc(-100% - 22px))" }}
      >
        <div
          className="kog-floating flex flex-col gap-2 rounded-2xl px-5 py-4"
          style={{ ...pop(frame, CARD_START), transformOrigin: "bottom center" }}
        >
          <div className="flex items-center gap-4">
            <span className="text-[20px] font-medium text-foreground">src/auth/session-store.ts</span>
            <RiskBadge tier="high" score={87} className="text-[16px]" />
          </div>
          <span className="text-[16px] text-muted-foreground">24 commits in 90 days · 812 LOC · no paired test</span>
        </div>
      </div>
      <AbsoluteFill className="items-start justify-end" style={{ padding: portrait ? "0 40px 90px" : "0 56px 56px" }}>
        <Legend frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
