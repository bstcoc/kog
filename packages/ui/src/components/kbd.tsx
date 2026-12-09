import type { ReactNode } from "react";

type KbdProps = {
  children: ReactNode;
};

export function Kbd({ children }: KbdProps) {
  return (
    <kbd className="inline-flex items-center rounded-sm border border-border bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground">
      {children}
    </kbd>
  );
}
