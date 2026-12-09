import type { ReactNode } from "react";

type WindowFrameProps = {
  title: string;
  children: ReactNode;
  className?: string;
};

export function WindowFrame({ title, children, className = "" }: WindowFrameProps) {
  return (
    <div
      className={`flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-hairline bg-background shadow-popover ${className}`}
    >
      <div className="flex h-9 shrink-0 items-center gap-1.5 border-b border-border bg-sidebar px-3.5">
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="ml-2 truncate text-[12px] text-muted-foreground">{title}</span>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}
