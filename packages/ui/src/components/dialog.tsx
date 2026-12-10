import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "../lib/utils";

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  align?: "center" | "top";
  contentClassName?: string;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  children: ReactNode;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  align = "center",
  contentClassName,
  onKeyDown,
  children,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            "kog-dialog-overlay fixed inset-0 z-50 flex justify-center bg-foreground/20 p-4 backdrop-blur-xs sm:p-6",
            align === "top" ? "items-start pt-[14vh]" : "items-center",
          )}
        >
          <DialogPrimitive.Content
            onKeyDown={onKeyDown}
            {...(description ? {} : { "aria-describedby": undefined })}
            className={cn(
              "kog-dialog flex w-full flex-col overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground outline-none",
              contentClassName,
            )}
          >
            <DialogPrimitive.Title className="sr-only">
              {title}
            </DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="sr-only">
                {description}
              </DialogPrimitive.Description>
            )}
            {children}
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
