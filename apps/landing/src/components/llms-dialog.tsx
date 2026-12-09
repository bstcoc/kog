import { Button } from "@kog/ui";
import { ExternalLink, Sparkles, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { useLlmsTxt } from "../lib/use-llms-txt";
import { CopyButton } from "./copy-button";

type LlmsDialogProps = {
  open: boolean;
  onClose: () => void;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapFocus(container: HTMLElement, event: KeyboardEvent): void {
  const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  if (focusables.length === 0) {
    event.preventDefault();
    container.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (event.shiftKey) {
    if (active === first || active === container || !container.contains(active)) {
      event.preventDefault();
      last?.focus();
    }
    return;
  }
  if (active === last || !container.contains(active)) {
    event.preventDefault();
    first?.focus();
  }
}

export function LlmsDialog({ open, onClose }: LlmsDialogProps) {
  const { llms } = useLandingMessages();
  const { content, loading, error } = useLlmsTxt(open);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const appRoot = document.getElementById("root");
    const previousInert = appRoot?.inert ?? false;
    const previousAriaHidden = appRoot?.getAttribute("aria-hidden") ?? null;
    if (appRoot) {
      appRoot.inert = true;
      appRoot.setAttribute("aria-hidden", "true");
    }

    dialogRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        trapFocus(dialogRef.current, event);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (appRoot) {
        appRoot.inert = previousInert;
        if (previousAriaHidden === null) {
          appRoot.removeAttribute("aria-hidden");
        } else {
          appRoot.setAttribute("aria-hidden", previousAriaHidden);
        }
      }
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4 backdrop-blur-xs sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-hairline bg-background shadow-popover outline-none"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-primary" />
              <h2 id={titleId} className="m-0 text-[15px] font-semibold tracking-[-0.02em] text-foreground">
                {llms.title}
              </h2>
            </div>
            <p className="m-0 mt-1 text-[13px] text-muted-foreground">{llms.subtitle}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {content !== null && <CopyButton text={content} label={llms.copy} />}
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="kog-btn inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[12px] font-medium text-foreground no-underline hover:bg-muted"
            >
              <span>{llms.openRaw}</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
            </a>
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
      </div>
    </div>,
    document.body,
  );
}
