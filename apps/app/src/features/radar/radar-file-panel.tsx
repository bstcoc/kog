import { Alert, Button, Card } from "@kog/ui";
import { useEffect, useMemo, useState } from "react";
import { fetchFileDiff } from "../../lib/api";
import type { FileHealth, ReviewNote, ScopeRequest } from "../../lib/types";
import { DiffViewer, parseUnifiedDiff } from "./diff-viewer";
import { RadarFileHeader } from "./radar-file-header";
import { NoteCard } from "./review-note-card";
import { NoteComposer } from "./review-note-composer";

type RadarFilePanelProps = {
  files: FileHealth[];
  activeFile: FileHealth;
  scope: ScopeRequest;
  reviewedSet: Set<string>;
  notes: ReviewNote[];
  onSelectFile: (path: string) => void;
  onToggleReviewed: (path: string) => Promise<void>;
  onAddNote: (path: string, line: number | null, body: string) => Promise<void>;
  onRemoveNote: (id: string) => Promise<void>;
};

type DiffResult = { status: "ready"; text: string } | { status: "error" };

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

export function RadarFilePanel({
  files,
  activeFile,
  scope,
  reviewedSet,
  notes,
  onSelectFile,
  onToggleReviewed,
  onAddNote,
  onRemoveNote,
}: RadarFilePanelProps) {
  const [diff, setDiff] = useState<DiffResult | null>(null);
  const [draftLine, setDraftLine] = useState<number | null>();

  const activePath = activeFile.path;
  const rows = useMemo(
    () => parseUnifiedDiff(diff?.status === "ready" ? diff.text : ""),
    [diff],
  );
  const activeIdx = files.findIndex((f) => f.path === activePath);

  const fileNotes = notes.filter((n) => n.path === activePath);
  const diffLines = new Set(rows.map((r) => r.newLine));
  const looseNotes = fileNotes.filter(
    (n) => n.line === null || !diffLines.has(n.line),
  );

  function stepFile(delta: number) {
    const next = files[(activeIdx + delta + files.length) % files.length];
    if (next) onSelectFile(next.path);
  }

  useEffect(() => {
    if (diff !== null) return;
    let cancelled = false;
    fetchFileDiff(activePath, scope)
      .then((text) => {
        if (!cancelled) setDiff({ status: "ready", text });
      })
      .catch(() => {
        if (!cancelled) setDiff({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [activePath, diff, scope]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const delta = e.key === "j" ? 1 : e.key === "k" ? -1 : 0;
      if (delta !== 0) {
        const next = files[(activeIdx + delta + files.length) % files.length];
        if (next) onSelectFile(next.path);
      } else if (e.key === "r") {
        void onToggleReviewed(activePath);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, activePath, files, onSelectFile, onToggleReviewed]);

  async function submitNote(line: number | null, body: string) {
    await onAddNote(activePath, line, body);
    setDraftLine(undefined);
  }

  function renderNotes(items: ReviewNote[], line: number | null) {
    return (
      <>
        {items.map((note) => (
          <NoteCard key={note.id} note={note} onRemove={onRemoveNote} />
        ))}
        {draftLine === line && (
          <NoteComposer
            line={line}
            onSubmit={(body) => submitNote(line, body)}
            onCancel={() => setDraftLine(undefined)}
          />
        )}
      </>
    );
  }

  function renderAfterLine(line: number) {
    const lineNotes = fileNotes.filter((n) => n.line === line);
    if (lineNotes.length === 0 && draftLine !== line) return null;
    return (
      <tr>
        <td colSpan={4} className="border-y border-border bg-sidebar px-4 py-3">
          <div className="max-w-2xl space-y-2">
            {renderNotes(lineNotes, line)}
          </div>
        </td>
      </tr>
    );
  }

  const showLoose = looseNotes.length > 0 || draftLine === null;

  return (
    <section
      aria-label="File review"
      className="flex min-h-0 min-w-0 flex-1 flex-col"
    >
      <RadarFileHeader
        file={activeFile}
        position={`${activeIdx + 1}/${files.length}`}
        isReviewed={reviewedSet.has(activePath)}
        onStep={stepFile}
        onToggleReviewed={() => void onToggleReviewed(activePath)}
        onAddFileNote={() => setDraftLine(null)}
      />

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-5 pb-24">
        {showLoose && (
          <div className="max-w-2xl space-y-2">
            {renderNotes(looseNotes, null)}
          </div>
        )}
        {diff?.status === "error" ? (
          <Alert role="alert" variant="destructive" className="items-center">
            Could not load the diff for {activePath}.
            <Button
              variant="outline"
              onClick={() => setDiff(null)}
            >
              Retry
            </Button>
          </Alert>
        ) : (
          <Card className="overflow-hidden">
            <DiffViewer
              rows={rows}
              loading={diff === null}
              onSelectLineForNote={setDraftLine}
              renderAfterLine={renderAfterLine}
            />
          </Card>
        )}
      </div>
    </section>
  );
}
