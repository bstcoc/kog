import { useCallback, useEffect, useRef, useState } from "react";
import { fetchUpdateState, postUpdateInstall } from "./api";
import type { UpdateState, UpdateStatus } from "./types";

const FAST_POLL_MS = 2_000;
const REFRESH_MS = 60 * 60 * 1_000;

type UpdateControl = {
  update: UpdateState | null;
  install: () => void;
};

function pollDelay(status: UpdateStatus): number | null {
  if (status === "disabled" || status === "installed") return null;
  if (status === "checking" || status === "installing") return FAST_POLL_MS;
  return REFRESH_MS;
}

export function useUpdateState(): UpdateControl {
  const [update, setUpdate] = useState<UpdateState | null>(null);
  const installingRef = useRef(false);
  const pollNowRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    let latestRequest = 0;
    const load = (): void => {
      const request = ++latestRequest;
      fetchUpdateState()
        .then((state) => {
          if (cancelled || request !== latestRequest) return;
          const stale = installingRef.current && state.status === "available";
          if (state.status === "installed" || state.status === "error") {
            installingRef.current = false;
          }
          if (!stale) setUpdate(state);
          const delay = stale ? FAST_POLL_MS : pollDelay(state.status);
          if (delay !== null) timer = window.setTimeout(load, delay);
        })
        .catch(() => {
          if (cancelled || request !== latestRequest) return;
          if (!installingRef.current) setUpdate(null);
        });
    };
    pollNowRef.current = () => {
      window.clearTimeout(timer);
      load();
    };
    load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const install = useCallback(() => {
    if (installingRef.current) return;
    installingRef.current = true;
    setUpdate((prev) => (prev ? { ...prev, status: "installing" } : prev));
    postUpdateInstall()
      .then((state) => {
        if (state.status !== "installing") installingRef.current = false;
        setUpdate(state);
        pollNowRef.current();
      })
      .catch((err: unknown) => {
        installingRef.current = false;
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
