import { Badge } from "@kog/ui";
import type { ReactNode } from "react";

type EyebrowBadgeProps = {
  children: ReactNode;
  className?: string;
};

export function EyebrowBadge({ children, className = "" }: EyebrowBadgeProps) {
  return <Badge className={`px-3 py-1 text-[13px] ${className}`}>{children}</Badge>;
}
