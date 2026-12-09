import { RiskBadge, ScoreBar } from "@kog/ui";
import { rise } from "../lib/motion";
import { CHANGED_FILES } from "../lib/promo-data";

export function HotspotList({ frame, start }: { frame: number; start: number }) {
  return (
    <div className="flex w-[640px] flex-col gap-3">
      <span className="px-1 text-[18px] font-medium text-foreground" style={rise(frame, start, 8, 26)}>
        Hotspots
      </span>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {CHANGED_FILES.slice(0, 4).map((file, index) => (
          <div
            key={file.path}
            className="flex h-[62px] items-center justify-between border-b border-border px-5 last:border-b-0"
            style={rise(frame, start + 6 + index * 4, 8, 26)}
          >
            <span className="text-[18px] text-foreground">{file.path}</span>
            <span className="flex items-center gap-4">
              <ScoreBar tier={file.tier} score={file.score} className="h-2 w-20" />
              <RiskBadge tier={file.tier} score={file.score} className="text-[15px]" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
