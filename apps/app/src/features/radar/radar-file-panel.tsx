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

type Draft = { path: string; line: number | null };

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
  const [diffCache, setDiffCache] = useState<{
    key: string;
    text: string;
  } | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  const activePath = activeFile.path;
  const diffKey = `${scope}:${activePath}`;
  const isStale = diffCache !== null && diffCache.key !== diffKey;
  const rows = useMemo(
    () => parseUnifiedDiff(diffCache?.text ?? ""),
    [diffCache],
  );
  const activeIdx = files.findIndex((f) => f.path === activePath);
  const draftLine = draft?.path === activePath ? draft.line : undefined;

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
    let cancelled = false;
    fetchFileDiff(activePath, scope)
      .then((text) => {
        if (!cancelled) setDiffCache({ key: diffKey, text });
      })
      .catch(() => {
        if (!cancelled) setDiffCache({ key: diffKey, text: "" });
      });
    return () => {
      cancelled = true;
    };
  }, [activePath, diffKey, scope]);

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
    return (
      <>
        {items.map((note) => (
          <NoteCard key={note.id} note={note} onRemove={onRemoveNote} />
        ))}
        {draftLine === line && (
          <NoteComposer
            line={line}
            onSubmit={(body) => submitNote(line, body)}
            onCancel={() => setDraft(null)}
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
        onAddFileNote={() => setDraft({ path: activePath, line: null })}
      />

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-5 pb-24">
        {showLoose && (
          <div className="max-w-2xl space-y-2">
            {renderNotes(looseNotes, null)}
          </div>
        )}
        <div
          className={`overflow-hidden rounded-2xl border border-border bg-card transition-opacity duration-150 ${
            isStale ? "opacity-60" : "opacity-100"
          }`}
        >
          <DiffViewer
            rows={rows}
            loading={diffCache === null}
            onSelectLineForNote={(line) => setDraft({ path: activePath, line })}
            renderAfterLine={renderAfterLine}
          />
        </div>
      </div>
    </section>
  );
}
