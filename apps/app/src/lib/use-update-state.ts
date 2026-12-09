import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchUpdateState,
  postUpdateInstall,
  postUpdateRestart,
} from "./api";
import type { UpdateState, UpdateStatus } from "./types";

const FAST_POLL_MS = 2_000;
const RESTART_POLL_MS = 500;
const RESTART_TIMEOUT_MS = 30_000;
const REFRESH_MS = 60 * 60 * 1_000;
const RESTART_FALLBACK_MESSAGE =
  "KOG did not restart automatically. Restart KOG in your terminal and reload this page.";

type UpdateControl = {
  update: UpdateState | null;
  install: () => void;
  restart: () => void;
};

function pollDelay(status: UpdateStatus): number | null {
  if (status === "disabled" || status === "installed") return null;
  if (status === "checking" || status === "installing") return FAST_POLL_MS;
  if (status === "restarting") return RESTART_POLL_MS;
  return REFRESH_MS;
}

export function useUpdateState(): UpdateControl {
  const [update, setUpdate] = useState<UpdateState | null>(null);
  const installingRef = useRef(false);
  const restartingRef = useRef(false);
  const pollNowRef = useRef<() => void>(() => undefined);
  const startRestartPollRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    let latestRequest = 0;

    const finishRestartTimeout = (): void => {
      restartingRef.current = false;
      setUpdate((prev) =>
        prev
          ? { ...prev, status: "installed", message: RESTART_FALLBACK_MESSAGE }
          : prev,
      );
    };

    const pollRestart = (deadline: number): void => {
      timer = window.setTimeout(() => {
        if (cancelled || !restartingRef.current) return;
        fetchUpdateState()
          .then((state) => {
            if (cancelled || !restartingRef.current) return;
            if (state.status !== "restarting") {
              window.location.reload();
              return;
            }
            if (Date.now() >= deadline) {
              finishRestartTimeout();
              return;
            }
            pollRestart(deadline);
          })
          .catch(() => {
            if (cancelled || !restartingRef.current) return;
            if (Date.now() >= deadline) {
              finishRestartTimeout();
              return;
            }
            pollRestart(deadline);
          });
      }, RESTART_POLL_MS);
    };

    const load = (): void => {
      const request = ++latestRequest;
      fetchUpdateState()
        .then((state) => {
          if (cancelled || request !== latestRequest || restartingRef.current) {
            return;
          }
          const stale = installingRef.current && state.status === "available";
          if (state.status === "installed" || state.status === "error") {
            installingRef.current = false;
          }
          if (!stale) setUpdate(state);
          const delay = stale ? FAST_POLL_MS : pollDelay(state.status);
          if (delay !== null) timer = window.setTimeout(load, delay);
        })
        .catch(() => {
          if (cancelled || request !== latestRequest || restartingRef.current) {
            return;
          }
          if (!installingRef.current) setUpdate(null);
        });
    };

    pollNowRef.current = () => {
      window.clearTimeout(timer);
      load();
    };
    startRestartPollRef.current = () => {
      window.clearTimeout(timer);
      pollRestart(Date.now() + RESTART_TIMEOUT_MS);
    };

    load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const install = useCallback(() => {
    if (installingRef.current || restartingRef.current) return;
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

  const restart = useCallback(() => {
    if (restartingRef.current || installingRef.current) return;
    restartingRef.current = true;
    setUpdate((prev) =>
      prev
        ? { ...prev, status: "restarting", message: "Restarting KOG…" }
        : prev,
    );
    postUpdateRestart()
      .then((state) => {
        if (state.status !== "restarting") {
          restartingRef.current = false;
          setUpdate(state);
          return;
        }
        setUpdate(state);
        startRestartPollRef.current();
      })
      .catch((err: unknown) => {
        restartingRef.current = false;
        setUpdate((prev) =>
          prev
            ? {
                ...prev,
                status: "installed",
                message:
                  err instanceof Error
                    ? `Restart failed (${err.message}). Restart KOG in your terminal.`
                    : RESTART_FALLBACK_MESSAGE,
              }
            : prev,
        );
      });
  }, []);

  return { update, install, restart };
}
