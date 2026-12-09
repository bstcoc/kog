import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN_OUT, mix, progress } from "../lib/motion";

export const SCENE_OVERLAP = 16;

type SceneShellProps = {
  children: ReactNode;
};

export function SceneShell({ children }: SceneShellProps) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const enter = progress(frame, 0, SCENE_OVERLAP);
  const exit = progress(frame, durationInFrames - SCENE_OVERLAP, SCENE_OVERLAP, EASE_IN_OUT);
  return (
    <AbsoluteFill
      style={{
        opacity: enter * (1 - exit),
        transform: `scale(${mix(1, 0.985, exit)})`,
        filter: `blur(${mix(0, 10, exit)}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}
