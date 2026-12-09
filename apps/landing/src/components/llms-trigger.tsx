import { Tooltip } from "@kog/ui";
import { Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { LlmsDialog } from "./llms-dialog";

type LlmsTriggerProps = {
  side?: "top" | "bottom";
};

export function LlmsTrigger({ side = "bottom" }: LlmsTriggerProps) {
  const [open, setOpen] = useState(false);
  const { llms } = useLandingMessages();
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <Tooltip content={llms.tooltip} side={side}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={llms.triggerLabel}
          className="kog-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </Tooltip>
      <LlmsDialog open={open} onClose={close} />
    </>
  );
}
