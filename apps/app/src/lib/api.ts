import type {
  ReviewNote,
  ReviewState,
  ScopeRequest,
  Snapshot,
  UpdateState,
} from "./types";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}

export function fetchSnapshot(
  scope: ScopeRequest,
  rescan: boolean,
): Promise<Snapshot> {
  const refresh = rescan ? "&refresh=1" : "";
  return requestJson<Snapshot>(
    `/api/snapshot?scope=${encodeURIComponent(scope)}${refresh}`,
  );
}

export async function fetchFileDiff(
  path: string,
  scope: ScopeRequest,
  signal: AbortSignal,
): Promise<string> {
  const res = await requestJson<{ path: string; diff: string }>(
    `/api/diff?path=${encodeURIComponent(path)}&scope=${encodeURIComponent(scope)}`,
    { signal },
  );
  return res.diff;
}

export function fetchReviewStates(): Promise<ReviewState[]> {
  return requestJson<ReviewState[]>("/api/review/state");
}

export function postReviewState(
  path: string,
  reviewed: boolean,
): Promise<ReviewState> {
  return requestJson<ReviewState>("/api/review/state", {
    method: "POST",
    body: JSON.stringify({ path, reviewed }),
  });
}

export function fetchReviewNotes(): Promise<ReviewNote[]> {
  return requestJson<ReviewNote[]>("/api/review/notes");
}

export function postReviewNote(
  path: string,
  line: number | null,
  body: string,
): Promise<ReviewNote> {
  return requestJson<ReviewNote>("/api/review/notes", {
    method: "POST",
    body: JSON.stringify({ path, line, body }),
  });
}

export function deleteReviewNote(id: string): Promise<{ deleted: boolean }> {
  return requestJson<{ deleted: boolean }>(
    `/api/review/notes/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

export function fetchUpdateState(): Promise<UpdateState> {
  return requestJson<UpdateState>("/api/update");
}

function isUpdateState(value: unknown): value is UpdateState {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { status?: unknown }).status === "string"
  );
}

async function postUpdateAction(
  url: string,
  fallbackError: string,
): Promise<UpdateState> {
  const res = await fetch(url, { method: "POST" });
  const raw: unknown = await res.json().catch(() => null);
  if (isUpdateState(raw)) return raw;
  const reason =
    typeof raw === "object" && raw !== null && "error" in raw
      ? String((raw as { error: unknown }).error)
      : fallbackError;
  throw new Error(`HTTP ${res.status}: ${reason}`);
}

export function postUpdateInstall(): Promise<UpdateState> {
  return postUpdateAction("/api/update/install", "update install failed");
}

export function postUpdateRestart(): Promise<UpdateState> {
  return postUpdateAction("/api/update/restart", "restart failed");
}
