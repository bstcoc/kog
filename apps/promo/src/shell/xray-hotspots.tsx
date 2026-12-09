import { RiskBadge, ScoreBar } from "@kog/ui";
import { rise } from "../lib/motion";
import { CHANGED_FILES } from "../lib/promo-data";

export function XrayHotspots({ frame, start }: { frame: number; start: number }) {
  const hottest = [...CHANGED_FILES.slice(0, 5)].sort((a, b) => b.score - a.score);
  return (
    <div className="mx-auto flex w-[1240px] flex-col gap-3">
      <span className="px-1 text-[18px] font-medium text-foreground">Hotspots · churn × complexity</span>
      {hottest.map((file, index) => (
        <div
          key={file.path}
          className="flex h-[62px] items-center gap-6 rounded-2xl border border-border bg-card px-6"
          style={rise(frame, start + index * 3, 8, 26)}
        >
          <span className="w-[440px] text-[18px] text-foreground">{file.path}</span>
          <ScoreBar tier={file.tier} score={file.score} className="h-2.5 flex-1" />
          <RiskBadge tier={file.tier} score={file.score} className="text-[15px]" />
        </div>
      ))}
    </div>
  );
}
