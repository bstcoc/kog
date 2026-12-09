import { EmptyState } from "@kog/ui";
import { MessageSquare, Trash2 } from "lucide-react";
import type { ReviewNote } from "../../lib/types";

type ReviewNotesViewProps = {
  notes: ReviewNote[];
  onOpenFile: (path: string) => void;
  onRemoveNote: (id: string) => Promise<void>;
};

export function ReviewNotesView({
  notes,
  onOpenFile,
  onRemoveNote,
}: ReviewNotesViewProps) {
  return (
    <div className="flex-1 overflow-y-auto pb-24">
      <div className="mx-auto max-w-[1140px] space-y-6 px-8 py-8">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Review Notes
          </h1>
          <p className="text-sm text-muted-foreground">
            Notes left during review and shared live with MCP coding agents.
          </p>
        </div>

        {notes.length === 0 ? (
          <div className="flex justify-center rounded-lg border border-border bg-card">
            <EmptyState
              icon={<MessageSquare className="h-5 w-5" />}
              heading="No Review Notes yet"
              description="Open a file in Review Radar to attach a note for your coding agent."
            />
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-[13px] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">File</th>
                  <th className="w-24 px-4 py-3 font-medium">Line</th>
                  <th className="px-4 py-3 font-medium">Note</th>
                  <th className="w-12 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {notes.map((note) => (
                  <tr
                    key={note.id}
                    tabIndex={0}
                    onClick={() => onOpenFile(note.path)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onOpenFile(note.path);
                      }
                    }}
                    className="kog-table-row h-11 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <td className="px-4 py-2.5 text-[12.5px] text-foreground">
                      {note.path}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground tabular-nums">
                      {note.line !== null ? `L${note.line}` : "File"}
                    </td>
                    <td className="px-4 py-2.5 text-sm text-foreground">
                      {note.body}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        aria-label={`Delete note ${note.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          void onRemoveNote(note.id);
                        }}
                        className="kog-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
