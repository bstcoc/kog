import { Alert, Button, Card } from "@kog/ui";
import { useEffect, useMemo, useState } from "react";
import type { FileHealth, ReviewNote, ScopeRequest } from "../../lib/types";
import { DiffViewer, parseUnifiedDiff } from "./diff-viewer";
import { RadarFileHeader } from "./radar-file-header";
import { NoteCard } from "./review-note-card";
import { NoteComposer } from "./review-note-composer";
import { useFileDiff } from "./use-file-diff";

type RadarFilePanelProps = {
  snapshotRevision: number;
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

type Draft = { path: string; line: number | null; body: string };

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

export function RadarFilePanel({
  snapshotRevision,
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
  const [draft, setDraft] = useState<Draft | null>(null);

  const activePath = activeFile.path;
  const { diff: currentDiff, retry } = useFileDiff(
    activePath,
    scope,
    snapshotRevision,
  );
  const rows = useMemo(
    () =>
      parseUnifiedDiff(
        currentDiff?.status === "ready" ? currentDiff.text : "",
      ),
    [currentDiff],
  );
  const activeIdx = files.findIndex((f) => f.path === activePath);
  const activeDraft = draft?.path === activePath ? draft : null;

  const fileNotes = notes.filter((n) => n.path === activePath);
  const diffLines = new Set(rows.map((r) => r.newLine));
  const looseNotes = fileNotes.filter(
    (n) => n.line === null || !diffLines.has(n.line),
  );
  const orphanedLineDraft =
    activeDraft !== null &&
    activeDraft.line !== null &&
    currentDiff?.status === "ready" &&
    !diffLines.has(activeDraft.line);

  function stepFile(delta: number) {
    const next = files[(activeIdx + delta + files.length) % files.length];
    if (next) onSelectFile(next.path);
  }

  function openDraft(line: number | null) {
    setDraft((prev) => ({
      path: activePath,
      line,
      body: prev && prev.path === activePath && prev.line === line ? prev.body : "",
    }));
  }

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
    setDraft(null);
  }

  function renderNotes(items: ReviewNote[], line: number | null) {
    const showComposer =
      activeDraft !== null &&
      (activeDraft.line === line || (line === null && orphanedLineDraft));
    const composerLine = showComposer ? activeDraft.line : line;
    return (
      <>
        {items.map((note) => (
          <NoteCard key={note.id} note={note} onRemove={onRemoveNote} />
        ))}
        {showComposer && (
          <NoteComposer
            line={composerLine}
            body={activeDraft.body}
            onBodyChange={(body) =>
              setDraft((prev) =>
                prev && prev.path === activePath ? { ...prev, body } : prev,
              )
            }
            onSubmit={(body) => submitNote(composerLine, body)}
            onCancel={() => setDraft(null)}
          />
        )}
      </>
    );
  }

  function renderAfterLine(line: number) {
    const lineNotes = fileNotes.filter((n) => n.line === line);
    if (lineNotes.length === 0 && activeDraft?.line !== line) return null;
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

  const showLoose =
    looseNotes.length > 0 || activeDraft?.line === null || orphanedLineDraft;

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
        onAddFileNote={() => openDraft(null)}
      />

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-5 pb-24">
        {showLoose && (
          <div className="max-w-2xl space-y-2">
            {renderNotes(looseNotes, null)}
          </div>
        )}
        {currentDiff?.status === "error" ? (
          <Alert role="alert" variant="destructive" className="items-center">
            Could not load the diff for {activePath}.
            <Button variant="outline" onClick={retry}>
              Retry
            </Button>
          </Alert>
        ) : (
          <Card className="overflow-hidden">
            <DiffViewer
              rows={rows}
              loading={currentDiff === null}
              onSelectLineForNote={openDraft}
              renderAfterLine={renderAfterLine}
            />
          </Card>
        )}
      </div>
    </section>
  );
}
