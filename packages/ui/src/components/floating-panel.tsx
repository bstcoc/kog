import type { HTMLAttributes, Ref } from "react";
import { cn } from "../lib/utils";

type FloatingPanelProps = HTMLAttributes<HTMLDivElement> & {
  ref?: Ref<HTMLDivElement>;
};

export function FloatingPanel({ className, ...props }: FloatingPanelProps) {
  return (
    <div className={cn("kog-floating rounded-2xl", className)} {...props} />
  );
}
