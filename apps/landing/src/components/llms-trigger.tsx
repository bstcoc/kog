import { Tooltip } from "@kog/ui";
import { Bot } from "lucide-react";
import { useCallback, useState } from "react";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { HEADER_ACTION_CLASS, HEADER_ACTION_IDLE_CLASS } from "./header-action-class";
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
          aria-haspopup="dialog"
          className={`${HEADER_ACTION_CLASS} ${open ? "bg-muted text-foreground" : HEADER_ACTION_IDLE_CLASS}`}
        >
          <Bot aria-hidden="true" className="h-4 w-4" />
          <span className="hidden sm:inline">{llms.title}</span>
        </button>
      </Tooltip>
      <LlmsDialog open={open} onClose={close} />
    </>
  );
}
