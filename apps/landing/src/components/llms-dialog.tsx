import { Button, Dialog } from "@kog/ui";
import { ExternalLink, X } from "lucide-react";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { useLlmsTxt } from "../lib/use-llms-txt";
import { CopyButton } from "./copy-button";

type LlmsDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function LlmsDialog({ open, onClose }: LlmsDialogProps) {
  const { llms } = useLandingMessages();
  const { content, loading, error } = useLlmsTxt(open);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={llms.title}
      description={llms.subtitle}
      contentClassName="max-h-[82vh] max-w-2xl bg-background"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div className="min-w-0" aria-hidden="true">
          <h2 className="m-0 text-[15px] font-semibold tracking-[-0.02em] text-foreground">
            {llms.title}
          </h2>
          <p className="m-0 mt-1 text-[13px] text-muted-foreground">{llms.subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {content !== null && <CopyButton text={content} label={llms.copy} />}
          <Button variant="ghost" size="sm" asChild className="px-2.5 text-[12px] text-foreground no-underline">
            <a href="/llms.txt" target="_blank" rel="noopener noreferrer">
              <span>{llms.openRaw}</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
            </a>
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={llms.close}>
            <X aria-hidden="true" className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto bg-muted/40 p-5">
        {loading && <p className="m-0 text-[13px] text-muted-foreground">{llms.loading}</p>}
        {error && <p className="m-0 text-[13px] text-destructive">{llms.error}</p>}
        {content !== null && (
          <pre className="m-0 font-sans text-[13px] leading-relaxed whitespace-pre-wrap text-foreground">
            {content}
          </pre>
        )}
      </div>
    </Dialog>
  );
}
