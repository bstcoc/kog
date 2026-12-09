import type { ChangedFile } from "../lib/landing-data";

export function DiffStatRow({ file }: { file: ChangedFile }) {
  return (
    <li className="flex h-10 items-center justify-between gap-3 border-b border-border px-4 last:border-b-0">
      <span className="min-w-0 truncate text-[13px] text-foreground/70">{file.path}</span>
      <span className="flex shrink-0 items-center gap-2 text-[12px] tabular-nums">
        <span className="text-risk-low">+{file.added}</span>
        <span className="text-risk-high">−{file.removed}</span>
      </span>
    </li>
  );
}
