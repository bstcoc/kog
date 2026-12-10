import { Button, Tooltip } from "@kog/ui";
import { Bot } from "lucide-react";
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
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen(true)}
          aria-label={llms.triggerLabel}
          aria-haspopup="dialog"
          className={open ? "bg-muted text-foreground" : undefined}
        >
          <Bot aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
        </Button>
      </Tooltip>
      <LlmsDialog open={open} onClose={close} />
    </>
  );
}
