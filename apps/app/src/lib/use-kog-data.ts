import { useCallback, useEffect, useRef, useState } from "react";
import {
  deleteReviewNote,
  fetchReviewNotes,
  fetchReviewStates,
  fetchSnapshot,
  postReviewNote,
  postReviewState,
} from "./api";
import type { ReviewNote, ScopeRequest, Snapshot } from "./types";

type KogDataState = {
  snapshotRevision: number;
  snapshot: Snapshot | null;
  reviewedSet: Set<string>;
  notes: ReviewNote[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  toggleReviewed: (path: string) => Promise<void>;
  addNote: (path: string, line: number | null, body: string) => Promise<void>;
  removeNote: (id: string) => Promise<void>;
};

type FetchResult = {
  scope: ScopeRequest;
  snapshotRevision: number;
  snapshot: Snapshot | null;
  error: string | null;
};

export function useKogData(scope: ScopeRequest): KogDataState {
  const [result, setResult] = useState<FetchResult | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [mutationError, setError] = useState<string | null>(null);
  const [reviewedSet, setReviewedSet] = useState<Set<string>>(() => new Set());
  const [notes, setNotes] = useState<ReviewNote[]>([]);
  const requestIdRef = useRef(0);

  const loadData = useCallback(
    async (targetScope: ScopeRequest, rescan: boolean) => {
      const [snap, states, loadedNotes] = await Promise.all([
        fetchSnapshot(targetScope, rescan),
        fetchReviewStates(),
        fetchReviewNotes(),
      ]);
      return { snap, states, loadedNotes };
    },
    [],
  );

  const executeLoad = useCallback(
    (targetScope: ScopeRequest, requestId: number, rescan: boolean) => {
      loadData(targetScope, rescan)
        .then(({ snap, states, loadedNotes }) => {
          if (requestIdRef.current !== requestId) return;
          setError(null);
          setResult({
            snapshotRevision: requestId,
            scope: targetScope,
            snapshot: snap,
            error: null,
          });
          setReviewedSet(
            new Set(states.filter((s) => s.reviewed).map((s) => s.path)),
          );
          setNotes(loadedNotes);
        })
        .catch((err: unknown) => {
          if (requestIdRef.current !== requestId) return;
          setResult({
            snapshotRevision: requestId,
            scope: targetScope,
            snapshot: null,
            error:
              err instanceof Error
                ? err.message
                : "Failed to load KOG snapshot",
          });
        })
        .finally(() => {
          if (requestIdRef.current === requestId) {
            setRefreshing(false);
          }
        });
    },
    [loadData],
  );

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    executeLoad(scope, requestId, false);

    return () => {
      requestIdRef.current += 1;
    };
  }, [scope, executeLoad]);

  const refresh = useCallback(() => {
    const requestId = ++requestIdRef.current;
    setRefreshing(true);
    setError(null);
    executeLoad(scope, requestId, true);
  }, [scope, executeLoad]);

  const toggleReviewed = useCallback(
    async (path: string) => {
      const next = !reviewedSet.has(path);
      setReviewedSet((prev) => {
        const copy = new Set(prev);
        if (next) copy.add(path);
        else copy.delete(path);
        return copy;
      });
      try {
        await postReviewState(path, next);
      } catch (err: unknown) {
        setReviewedSet((prev) => {
          const copy = new Set(prev);
          if (next) copy.delete(path);
          else copy.add(path);
          return copy;
        });
        setError(
          err instanceof Error ? err.message : "Failed to update review state",
        );
      }
    },
    [reviewedSet],
  );

  const addNote = useCallback(
    async (path: string, line: number | null, body: string) => {
      const created = await postReviewNote(path, line, body);
      setNotes((prev) => [...prev, created]);
    },
    [],
  );

  const removeNote = useCallback(async (id: string) => {
    let removed: ReviewNote | undefined;
    let removedIndex = -1;
    setNotes((prev) => {
      removedIndex = prev.findIndex((n) => n.id === id);
      removed = removedIndex >= 0 ? prev[removedIndex] : undefined;
      return prev.filter((n) => n.id !== id);
    });
    try {
      await deleteReviewNote(id);
    } catch (err: unknown) {
      if (removed) {
        const noteToRestore = removed;
        setNotes((prev) => {
          if (prev.some((n) => n.id === noteToRestore.id)) return prev;
          const copy = [...prev];
          const insertAt = Math.min(Math.max(removedIndex, 0), copy.length);
          copy.splice(insertAt, 0, noteToRestore);
          return copy;
        });
      }
      setError(
        err instanceof Error ? err.message : "Failed to delete review note",
      );
    }
  }, []);

  const loading = refreshing || result === null || result.scope !== scope;
  const snapshot = result?.snapshot ?? null;
  const error =
    mutationError ?? (result?.scope === scope ? result.error : null);

  return {
    snapshotRevision: result?.snapshotRevision ?? 0,
    snapshot,
    reviewedSet,
    notes,
    loading,
    error,
    refresh,
    toggleReviewed,
    addNote,
    removeNote,
  };
}
