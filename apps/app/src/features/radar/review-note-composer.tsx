import { Button, Card, Input } from "@kog/ui";
import { MessageSquare } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { NOTE_CARD_CLASS } from "./review-note-style";

type NoteComposerProps = {
  line: number | null;
  body: string;
  autoFocus?: boolean;
  submitting: boolean;
  onAutoFocusConsumed?: () => void;
  onBodyChange: (body: string) => void;
  onSubmit: (body: string) => Promise<void>;
  onCancel: () => void;
};

export function NoteComposer({
  line,
  body,
  autoFocus = true,
  submitting,
  onAutoFocusConsumed,
  onBodyChange,
  onSubmit,
  onCancel,
}: NoteComposerProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (autoFocus && onAutoFocusConsumed) onAutoFocusConsumed();
  }, [autoFocus, onAutoFocusConsumed]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || submitting) return;
    setSubmitError(null);
    try {
      await onSubmit(trimmed);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save note",
      );
    }
  }

  return (
    <Card asChild className={NOTE_CARD_CLASS}>
      <form onSubmit={(e) => void handleSubmit(e)}>
        <MessageSquare className="mt-2 h-4 w-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1 space-y-2">
          <Input
            autoFocus={autoFocus}
            disabled={submitting}
            value={body}
            onChange={(e) => onBodyChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onCancel();
            }}
            placeholder={
              line === null ? "Note on this file..." : `Note on line ${line}...`
            }
            aria-label="New Review Note"
          />
          <div className="flex items-center justify-between gap-2">
            <p
              className={`text-xs ${submitError ? "text-destructive" : "text-muted-foreground"}`}
            >
              {submitError ?? "Readable by your agent over MCP"}
            </p>
            <div className="flex gap-1.5">
              <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting || !body.trim()}
              >
                Add Note
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Card>
  );
}
