import { AbsoluteFill, useCurrentFrame } from "remotion";
import { KogMark } from "../components/kog-mark";
import { mix, progress, rise } from "../lib/motion";

export function LogoIntro() {
  const frame = useCurrentFrame();
  const settle = progress(frame, 0, 150);
  return (
    <AbsoluteFill className="items-center justify-center">
      <div className="flex flex-col items-center" style={{ transform: `scale(${mix(1.04, 1, settle)})` }}>
        <div className="flex items-center gap-10">
          <KogMark frame={frame} start={4} size={180} />
          <span
            className="text-[176px] leading-none font-semibold tracking-[-0.05em] text-foreground"
            style={rise(frame, 40, 24, 44)}
          >
            KOG
          </span>
        </div>
        <p className="m-0 mt-10 text-[34px] font-medium tracking-[-0.01em] text-muted-foreground" style={rise(frame, 62, 18)}>
          Review Radar <span className="text-primary">&amp;</span> Codebase X-Ray
        </p>
      </div>
    </AbsoluteFill>
  );
}
