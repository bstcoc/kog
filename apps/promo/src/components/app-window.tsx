import type { ReactNode } from "react";

type AppWindowProps = {
  title: string;
  children: ReactNode;
};

export function AppWindow({ title, children }: AppWindowProps) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-hairline bg-background shadow-popover">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-sidebar px-4">
        <span className="h-3 w-3 rounded-full bg-border" />
        <span className="h-3 w-3 rounded-full bg-border" />
        <span className="h-3 w-3 rounded-full bg-border" />
        <span className="ml-3 text-[13px] text-muted-foreground">{title}</span>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}
