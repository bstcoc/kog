import { useEffect, useState } from "react";

type LlmsState = {
  content: string | null;
  loading: boolean;
  error: boolean;
};

let cachedContent: string | null = null;

export function useLlmsTxt(open: boolean): LlmsState {
  const [content, setContent] = useState<string | null>(cachedContent);
  const [attempt, setAttempt] = useState(open && cachedContent === null ? 1 : 0);
  const [failedAttempt, setFailedAttempt] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && content === null) {
      setAttempt((prev) => prev + 1);
    }
  }

  useEffect(() => {
    if (!open || cachedContent !== null || attempt === 0) return;
    const controller = new AbortController();

    fetch("/llms.txt", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((text) => {
        cachedContent = text;
        if (!controller.signal.aborted) {
          setContent(text);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setFailedAttempt(attempt);
        }
      });

    return () => {
      controller.abort();
    };
  }, [open, attempt]);

  const error = open && content === null && failedAttempt === attempt && attempt > 0;

  return {
    content,
    loading: open && content === null && !error,
    error,
  };
}
