import { Alert, Button, Card } from "@kog/ui";
import { useCallback, useEffect, useMemo } from "react";
import type { FileHealth, ReviewNote, ScopeRequest } from "../../lib/types";
import { DiffViewer, parseUnifiedDiff } from "./diff-viewer";
import { RadarFileHeader } from "./radar-file-header";
import { NoteCard } from "./review-note-card";
import { NoteComposer } from "./review-note-composer";
import { useFileDiff } from "./use-file-diff";
import { useRadarShortcuts } from "./use-radar-shortcuts";
import { useReviewDraft } from "./use-review-draft";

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
  const activePath = activeFile.path;
  const { diff: currentDiff, retry } = useFileDiff(
    activePath,
    scope,
    snapshotRevision,
  );
  const {
    activeDraft,
    openDraft,
    convertOrphanedDraft,
    consumeAutoFocus,
    updateBody,
    cancelDraft,
    submitDraft,
  } = useReviewDraft(activePath, onAddNote);

  const rows = useMemo(
    () =>
      parseUnifiedDiff(currentDiff?.status === "ready" ? currentDiff.text : ""),
    [currentDiff],
  );
  const activeIdx = files.findIndex((f) => f.path === activePath);
  const fileNotes = notes.filter((n) => n.path === activePath);
  const diffLines = useMemo(() => new Set(rows.map((r) => r.newLine)), [rows]);
  const looseNotes = fileNotes.filter(
    (n) => n.line === null || !diffLines.has(n.line),
  );
  const orphanedLineDraft =
    activeDraft !== null &&
    activeDraft.line !== null &&
    currentDiff?.status === "ready" &&
    !diffLines.has(activeDraft.line);
  const orphanedDraftId = orphanedLineDraft ? activeDraft.id : null;

  useEffect(() => {
    if (orphanedDraftId !== null) convertOrphanedDraft(orphanedDraftId);
  }, [convertOrphanedDraft, orphanedDraftId]);

  const stepFile = useCallback(
    (delta: number) => {
      const next = files[(activeIdx + delta + files.length) % files.length];
      if (next) onSelectFile(next.path);
    },
    [activeIdx, files, onSelectFile],
  );

  useRadarShortcuts(activePath, stepFile, onToggleReviewed);

  function renderNotes(items: ReviewNote[], line: number | null) {
    const showComposer =
      activeDraft !== null &&
      (activeDraft.line === line || (line === null && orphanedLineDraft));
    return (
      <>
        {items.map((note) => (
          <NoteCard key={note.id} note={note} onRemove={onRemoveNote} />
        ))}
        {showComposer && (
          <NoteComposer
            line={line}
            body={activeDraft.body}
            autoFocus={activeDraft.autoFocus}
            submitting={activeDraft.submitting}
            submitError={activeDraft.error}
            onAutoFocusConsumed={() => consumeAutoFocus(activeDraft.id)}
            onBodyChange={(body) => updateBody(activeDraft.id, body)}
            onSubmit={(body) =>
              submitDraft(activeDraft.id, activeDraft.path, line, body)
            }
            onCancel={() => cancelDraft(activeDraft.id)}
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
  const orphanedLine =
    activeDraft?.orphanedFromLine ??
    (orphanedLineDraft ? activeDraft.line : null);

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
            {orphanedLine !== null && (
              <Alert role="status">
                Line {orphanedLine} is no longer in the diff. This note will be
                saved on the file.
              </Alert>
            )}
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
