import type { ReactNode } from "react";

type EyebrowBadgeProps = {
  children: ReactNode;
  className?: string;
};

export function EyebrowBadge({ children, className = "" }: EyebrowBadgeProps) {
  return (
    <span
      className={`inline-flex items-center self-start rounded-full bg-primary/10 px-3 py-1 text-[13px] font-medium text-primary ${className}`}
    >
      {children}
    </span>
  );
}
