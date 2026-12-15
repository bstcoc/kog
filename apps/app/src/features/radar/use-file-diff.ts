import { useEffect, useState } from "react";
import { fetchFileDiff } from "../../lib/api";
import type { ScopeRequest } from "../../lib/types";

type DiffState =
  | { key: string; status: "ready"; text: string }
  | { key: string; status: "error" };

export function useFileDiff(
  activePath: string,
  scope: ScopeRequest,
  snapshotRevision: number,
) {
  const [diffState, setDiffState] = useState<DiffState | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const diffKey = `${snapshotRevision}:${scope}:${activePath}:${retryTick}`;
  const current = diffState?.key === diffKey ? diffState : null;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetchFileDiff(activePath, scope, signal)
      .then((text) => {
        if (!signal.aborted) setDiffState({ key: diffKey, status: "ready", text });
      })
      .catch(() => {
        if (!signal.aborted) setDiffState({ key: diffKey, status: "error" });
      });
    return () => {
      controller.abort();
      setDiffState(null);
    };
  }, [activePath, diffKey, scope]);

  return {
    diff: current,
    retry: () => setRetryTick((tick) => tick + 1),
  };
}
