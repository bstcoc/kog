import { RiskBadge, ScoreBar } from "@kog/ui";
import { rise } from "../lib/motion";
import { CHANGED_FILES } from "../lib/promo-data";

const LOC = [812, 240, 530, 388, 64, 402, 48, 120];
const CHURN = [24, 6, 19, 31, 11, 9, 3, 2];

export function XrayTable({ frame, start }: { frame: number; start: number }) {
  return (
    <div className="mx-auto w-[1240px] overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid h-14 grid-cols-[1fr_120px_120px_210px] items-center border-b border-border px-6 text-[16px] text-muted-foreground">
        <span>File</span>
        <span className="text-right">LOC</span>
        <span className="text-right">Churn</span>
        <span className="text-right">Risk</span>
      </div>
      {CHANGED_FILES.slice(0, 6).map((file, index) => (
        <div
          key={file.path}
          className="grid h-[58px] grid-cols-[1fr_120px_120px_210px] items-center border-b border-border px-6 text-[18px] last:border-b-0"
          style={rise(frame, start + index * 3, 8, 26)}
        >
          <span className="text-foreground">{file.path}</span>
          <span className="text-right text-muted-foreground tabular-nums">{LOC[index]}</span>
          <span className="text-right text-muted-foreground tabular-nums">{CHURN[index]}</span>
          <span className="flex items-center justify-end gap-3">
            <ScoreBar tier={file.tier} score={file.score} className="h-2 w-12" />
            <RiskBadge tier={file.tier} score={file.score} className="text-[15px]" />
          </span>
        </div>
      ))}
    </div>
  );
}
