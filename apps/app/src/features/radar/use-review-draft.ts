import { useCallback, useRef, useState } from "react";

type ReviewDraft = {
  id: number;
  path: string;
  line: number | null;
  orphanedFromLine: number | null;
  body: string;
  autoFocus: boolean;
  submitting: boolean;
  error: string | null;
};

export function useReviewDraft(
  activePath: string,
  onAddNote: (path: string, line: number | null, body: string) => Promise<void>,
) {
  const [draft, setDraft] = useState<ReviewDraft | null>(null);
  const nextIdRef = useRef(1);

  const activeDraft = draft?.path === activePath ? draft : null;

  function openDraft(line: number | null) {
    setDraft((prev) => {
      if (prev && prev.path === activePath && prev.line === line) {
        return { ...prev, autoFocus: true };
      }
      const id = nextIdRef.current++;
      return {
        id,
        path: activePath,
        line,
        orphanedFromLine: null,
        body: "",
        autoFocus: true,
        submitting: false,
        error: null,
      };
    });
  }

  const convertOrphanedDraft = useCallback((draftId: number) => {
    setDraft((prev) =>
      prev?.id === draftId && prev.line !== null
        ? { ...prev, orphanedFromLine: prev.line, line: null }
        : prev,
    );
  }, []);

  function consumeAutoFocus(draftId: number) {
    setDraft((prev) =>
      prev?.id === draftId && prev.autoFocus
        ? { ...prev, autoFocus: false }
        : prev,
    );
  }

  function updateBody(draftId: number, body: string) {
    setDraft((prev) => (prev?.id === draftId ? { ...prev, body } : prev));
  }

  function cancelDraft(draftId: number) {
    setDraft((prev) => (prev?.id === draftId ? null : prev));
  }

  async function submitDraft(
    draftId: number,
    path: string,
    line: number | null,
    body: string,
  ) {
    setDraft((prev) =>
      prev?.id === draftId ? { ...prev, submitting: true, error: null } : prev,
    );
    try {
      await onAddNote(path, line, body);
      setDraft((prev) =>
        prev?.id === draftId && prev.body.trim() === body ? null : prev,
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save note";
      setDraft((prev) =>
        prev?.id === draftId
          ? { ...prev, submitting: false, error: message }
          : prev,
      );
    }
  }

  return {
    activeDraft,
    openDraft,
    convertOrphanedDraft,
    consumeAutoFocus,
    updateBody,
    cancelDraft,
    submitDraft,
  };
}
