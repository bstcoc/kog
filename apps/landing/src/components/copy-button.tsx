import { Button } from "@kog/ui";
import { Check, Copy } from "lucide-react";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { useCopy } from "../lib/use-copy";

type CopyButtonProps = {
  text: string;
  label: string;
  tone?: "light" | "dark";
};

export function CopyButton({ text, label, tone = "light" }: CopyButtonProps) {
  const { copied, copy } = useCopy(text);
  const { install } = useLandingMessages();
  const toneClass =
    tone === "dark"
      ? "text-background/60 hover:bg-background/10 hover:text-background"
      : "text-muted-foreground hover:bg-muted hover:text-foreground";
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={copy}
      aria-label={copied ? install.copied : label}
      className={`relative shrink-0 ${toneClass}`}
    >
      <span className={`kog-swap absolute inset-0 grid place-items-center ${copied ? "kog-swap-out" : ""}`}>
        <Copy aria-hidden="true" className="h-4 w-4" />
      </span>
      <span
        className={`kog-swap absolute inset-0 grid place-items-center ${tone === "dark" ? "text-background" : "text-primary"} ${copied ? "" : "kog-swap-out"}`}
      >
        <Check aria-hidden="true" className="h-4 w-4" />
      </span>
      <span role="status" className="sr-only">
        {copied ? install.copied : ""}
      </span>
    </Button>
  );
}
