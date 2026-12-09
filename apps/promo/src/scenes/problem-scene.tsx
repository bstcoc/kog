import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppWindow } from "../components/app-window";
import { Headline } from "../components/headline";
import { Stage } from "../components/stage";
import { mix, progress, rise } from "../lib/motion";
import { ALPHABETICAL_FILES } from "../lib/promo-data";
import { StatBar } from "../components/stat-bar";

const SWAP = 130;

export function ProblemScene() {
  const frame = useCurrentFrame();
  const swap = progress(frame, SWAP, 24);
  const question = frame >= SWAP;
  return (
    <AbsoluteFill className="items-center justify-center gap-14">
      <div className="grid">
        <div className="col-start-1 row-start-1" style={{ opacity: 1 - swap, filter: `blur(${swap * 8}px)` }}>
          <Headline title="Your agent just changed 8 files." start={6} />
        </div>
        {question && (
          <div className="col-start-1 row-start-1">
            <Headline title="Which one do you review first?" start={SWAP + 4} />
          </div>
        )}
      </div>
      <Stage width={1240} height={600} heightShare={0.56}>
        <AppWindow title="git diff --stat">
          <ul className="m-0 flex list-none flex-col p-0 px-8 py-5">
            {ALPHABETICAL_FILES.map((file, index) => (
              <li
                key={file.path}
                className="flex h-[66px] items-center justify-between border-b border-border last:border-b-0"
                style={{ ...rise(frame, 24 + index * 5, 16), opacity: progress(frame, 24 + index * 5, 30) * mix(1, 0.45, swap) }}
              >
                <span className="text-[22px] text-foreground">{file.path}</span>
                <span className="flex items-center gap-6 text-[19px] tabular-nums">
                  <span className="text-risk-low">+{file.added}</span>
                  <span className="text-risk-high">−{file.removed}</span>
                  <StatBar added={file.added} removed={file.removed} />
                </span>
              </li>
            ))}
          </ul>
        </AppWindow>
      </Stage>
    </AbsoluteFill>
  );
}
