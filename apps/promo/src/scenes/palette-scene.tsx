import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppWindow } from "../components/app-window";
import { Headline } from "../components/headline";
import { Stage } from "../components/stage";
import { pop, progress } from "../lib/motion";
import { DockMock, type DockState } from "../shell/dock-mock";
import { PaletteMock } from "../shell/palette-mock";
import { XrayHotspots } from "../shell/xray-hotspots";
import { XrayTable } from "../shell/xray-table";

const OPEN_AT = 196;

function dockState(frame: number): DockState {
  const base = { section: 2, sectionMoveAt: 46, revealAt: 62, tab: 1, tabMoveAt: 84, pressAt: OPEN_AT - 8 };
  if (frame < 46) return { ...base, section: 1, sectionMoveAt: 18, tab: 0 };
  if (frame < 130) return base;
  return { ...base, tab: 2, tabMoveAt: 130 };
}

export function PaletteScene() {
  const frame = useCurrentFrame();
  const hotspots = progress(frame, 130, 20);
  const dim = progress(frame, OPEN_AT, 20);
  return (
    <AbsoluteFill className="items-center justify-center gap-12">
      <Headline eyebrow="Dock & ⌘K" title="Every view is one keystroke away." start={6} />
      <Stage width={1600} height={800} heightShare={0.66}>
        <div className="h-full w-full" style={pop(frame, 2, 40)}>
          <AppWindow title="kog · Codebase X-Ray">
            <div className="absolute inset-0 grid px-10 pt-10">
              {frame >= 84 && (
                <div className="col-start-1 row-start-1" style={{ opacity: 1 - hotspots }}>
                  <XrayTable frame={frame} start={88} />
                </div>
              )}
              {frame >= 130 && (
                <div className="col-start-1 row-start-1">
                  <XrayHotspots frame={frame} start={134} />
                </div>
              )}
            </div>
            <div className="absolute inset-0 bg-foreground/10" style={{ opacity: dim }} />
            <div className="absolute inset-x-0 bottom-7 flex justify-center">
              <DockMock frame={frame} state={dockState(frame)} />
            </div>
            {frame >= OPEN_AT && (
              <div className="absolute inset-x-0 top-24 flex justify-center">
                <PaletteMock frame={frame} openAt={OPEN_AT} />
              </div>
            )}
          </AppWindow>
        </div>
      </Stage>
    </AbsoluteFill>
  );
}
