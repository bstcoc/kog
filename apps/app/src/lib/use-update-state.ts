import { useCallback, useEffect, useState } from "react";
import { fetchUpdateState, postUpdateInstall } from "./api";
import type { UpdateState } from "./types";

const CHECKING_RETRY_MS = 3_000;
const REFRESH_MS = 60 * 60 * 1_000;

type UpdateControl = {
  update: UpdateState | null;
  install: () => void;
};

export function useUpdateState(): UpdateControl {
  const [update, setUpdate] = useState<UpdateState | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const load = (): void => {
      fetchUpdateState()
        .then((state) => {
          if (cancelled) return;
          setUpdate(state);
          if (state.status === "disabled" || state.status === "installed") return;
          const delay = state.status === "checking" ? CHECKING_RETRY_MS : REFRESH_MS;
          timer = window.setTimeout(load, delay);
        })
        .catch(() => {
          if (!cancelled) setUpdate(null);
        });
    };
    load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const install = useCallback(() => {
    setUpdate((prev) => (prev ? { ...prev, status: "installing" } : prev));
    postUpdateInstall()
      .then(setUpdate)
      .catch((err: unknown) => {
        setUpdate((prev) =>
          prev
            ? {
                ...prev,
                status: "error",
                message: err instanceof Error ? err.message : "Update failed",
              }
            : prev,
        );
      });
  }, []);

  return { update, install };
}
