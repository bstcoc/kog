import { MessageSquare, Trash2 } from "lucide-react";
import type { ReviewNote } from "../../lib/types";
import { NOTE_CARD_CLASS } from "./review-note-style";

type NoteCardProps = {
  note: ReviewNote;
  onRemove: (id: string) => Promise<void>;
};

export function NoteCard({ note, onRemove }: NoteCardProps) {
  return (
    <div className={NOTE_CARD_CLASS}>
      <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] break-words text-foreground">{note.body}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {note.line === null ? "File" : `L${note.line}`} · Review Note ·
          readable by your agent over MCP
        </p>
      </div>
      <button
        type="button"
        onClick={() => void onRemove(note.id)}
        aria-label={`Delete note ${note.id}`}
        className="kog-btn shrink-0 cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
