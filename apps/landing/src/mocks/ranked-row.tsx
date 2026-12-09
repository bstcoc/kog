import { RiskBadge } from "@kog/ui";
import type { ChangedFile } from "../lib/landing-data";

export function RankedRow({ file, selected }: { file: ChangedFile; selected: boolean }) {
  return (
    <li
      className={`flex h-12 items-center justify-between gap-3 rounded-lg px-3 ${selected ? "bg-primary/7" : ""}`}
    >
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[13px] text-foreground">{file.path}</span>
        <span className="truncate text-[11.5px] text-muted-foreground">{file.reason}</span>
      </span>
      <RiskBadge tier={file.tier} score={file.score} />
    </li>
  );
}
