import { useRef, useState } from "react";

type ReviewDraft = {
  id: number;
  path: string;
  line: number | null;
  body: string;
  autoFocus: boolean;
  submitting: boolean;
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
        body: "",
        autoFocus: true,
        submitting: false,
      };
    });
  }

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
      prev?.id === draftId ? { ...prev, submitting: true } : prev,
    );
    try {
      await onAddNote(path, line, body);
      setDraft((prev) =>
        prev?.id === draftId && prev.body.trim() === body ? null : prev,
      );
    } catch (err) {
      setDraft((prev) =>
        prev?.id === draftId ? { ...prev, submitting: false } : prev,
      );
      throw err;
    }
  }

  return {
    activeDraft,
    openDraft,
    consumeAutoFocus,
    updateBody,
    cancelDraft,
    submitDraft,
  };
}
