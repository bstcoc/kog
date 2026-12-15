import { Alert, Button, Card } from "@kog/ui";
import { useCallback, useMemo, useRef, useState } from "react";
import type { FileHealth, ReviewNote, ScopeRequest } from "../../lib/types";
import { DiffViewer, parseUnifiedDiff } from "./diff-viewer";
import { RadarFileHeader } from "./radar-file-header";
import { NoteCard } from "./review-note-card";
import { NoteComposer } from "./review-note-composer";
import { useFileDiff } from "./use-file-diff";
import { useRadarShortcuts } from "./use-radar-shortcuts";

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

type Draft = {
  id: number;
  path: string;
  line: number | null;
  body: string;
  autoFocus: boolean;
};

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
  const nextDraftIdRef = useRef(1);

  const activePath = activeFile.path;
  const { diff: currentDiff, retry } = useFileDiff(activePath, scope, snapshotRevision);
  const rows = useMemo(
    () => parseUnifiedDiff(currentDiff?.status === "ready" ? currentDiff.text : ""),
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

  const stepFile = useCallback(
    (delta: number) => {
      const next = files[(activeIdx + delta + files.length) % files.length];
      if (next) {
        setDraft((prev) => (prev ? { ...prev, autoFocus: false } : null));
        onSelectFile(next.path);
      }
    },
    [activeIdx, files, onSelectFile],
  );

  useRadarShortcuts(activePath, stepFile, onToggleReviewed);

  function openDraft(line: number | null) {
    setDraft((prev) => {
      if (prev && prev.path === activePath && prev.line === line) {
        return { ...prev, autoFocus: true };
      }
      const id = nextDraftIdRef.current++;
      return { id, path: activePath, line, body: "", autoFocus: true };
    });
  }

  async function submitNote(draftId: number, path: string, line: number | null, body: string) {
    await onAddNote(path, line, body);
    setDraft((prev) => (prev?.id === draftId ? null : prev));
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
            autoFocus={activeDraft.autoFocus}
            onBodyChange={(body) =>
              setDraft((prev) =>
                prev?.id === activeDraft.id ? { ...prev, body } : prev,
              )
            }
            onSubmit={(body) =>
              submitNote(activeDraft.id, activeDraft.path, composerLine, body)
            }
            onCancel={() =>
              setDraft((prev) => (prev?.id === activeDraft.id ? null : prev))
            }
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
