import type { CSSProperties, ReactNode } from "react";
import { useVideoConfig } from "remotion";

type StageProps = {
  width: number;
  height: number;
  heightShare?: number;
  style?: CSSProperties;
  children: ReactNode;
};

export function Stage({ width, height, heightShare = 0.62, style, children }: StageProps) {
  const video = useVideoConfig();
  const scale = Math.min((video.width * 0.9) / width, (video.height * heightShare) / height);
  return (
    <div style={{ width: width * scale, height: height * scale, ...style }}>
      <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}
