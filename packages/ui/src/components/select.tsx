import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronsUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export type SelectOption = {
  value: string;
  label: string;
  icon?: ReactNode;
  lang?: string;
};

type SelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  triggerLabel?: string;
  className?: string;
};

export function Select({
  value,
  onValueChange,
  options,
  ariaLabel,
  triggerLabel,
  className,
}: SelectProps) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={cn(
          "kog-btn inline-flex h-9 cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background pr-2.5 pl-3 text-[13px] font-medium text-foreground outline-none hover:bg-muted focus-visible:border-ring data-[state=open]:bg-muted",
          className,
        )}
      >
        {triggerLabel ? <span>{triggerLabel}</span> : <SelectPrimitive.Value />}
        <SelectPrimitive.Icon>
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          align="start"
          className="kog-popover z-50 max-h-[min(22rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-hairline bg-popover p-1 shadow-popover"
        >
          <SelectPrimitive.Viewport>
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                className="relative flex h-8 cursor-pointer items-center rounded-sm pr-8 pl-2.5 text-[13px] text-foreground outline-none select-none data-[highlighted]:bg-muted data-[state=checked]:font-medium"
              >
                <SelectPrimitive.ItemText>
                  <span lang={opt.lang} className="inline-flex items-center gap-2">
                    {opt.icon}
                    {opt.label}
                  </span>
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5 inline-flex">
                  <Check className="h-3.5 w-3.5 text-primary" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
