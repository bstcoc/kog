import { AGENT_LOGOS } from "@kog/ui";
import { Check } from "lucide-react";
import { Img } from "remotion";
import { mix, pop, progress } from "../lib/motion";

export function OnboardPillMock({ frame, start, clickAt }: { frame: number; start: number; clickAt: number }) {
  const press = progress(frame, clickAt, 6) - progress(frame, clickAt + 6, 14);
  const copied = progress(frame, clickAt + 6, 18);
  return (
    <div style={pop(frame, start)}>
      <div
        className="inline-flex h-[72px] items-center gap-8 rounded-full border border-border bg-background pr-3 pl-8 text-[23px] font-medium text-foreground shadow-pill"
        style={{ transform: `scale(${1 - press * 0.03})` }}
      >
        <span className="grid">
          <span className="col-start-1 row-start-1" style={{ opacity: 1 - copied, filter: `blur(${copied * 4}px)` }}>
            Onboard your agent to KOG
          </span>
          <span
            className="col-start-1 row-start-1 inline-flex items-center justify-center gap-2 text-primary"
            style={{ opacity: copied, filter: `blur(${(1 - copied) * 4}px)`, transform: `translateY(${mix(6, 0, copied)}px)` }}
          >
            <Check className="h-6 w-6" />
            Prompt copied
          </span>
        </span>
        <span className="flex -space-x-3">
          {AGENT_LOGOS.map(({ src }, index) => (
            <span
              key={src}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-background shadow-hairline"
              style={pop(frame, start + 12 + index * 5, 26)}
            >
              <Img src={src} className="h-6 w-6" />
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
