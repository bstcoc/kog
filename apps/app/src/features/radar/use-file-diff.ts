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
    let cancelled = false;
    fetchFileDiff(activePath, scope)
      .then((text) => {
        if (!cancelled) setDiffState({ key: diffKey, status: "ready", text });
      })
      .catch(() => {
        if (!cancelled) setDiffState({ key: diffKey, status: "error" });
      });
    return () => {
      cancelled = true;
      setDiffState(null);
    };
  }, [activePath, diffKey, scope]);

  return {
    diff: current,
    retry: () => setRetryTick((tick) => tick + 1),
  };
}
