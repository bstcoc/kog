import { useEffect, useState } from "react";

type LlmsState = {
  content: string | null;
  loading: boolean;
  error: boolean;
};

let cachedContent: string | null = null;

export function useLlmsTxt(open: boolean): LlmsState {
  const [content, setContent] = useState<string | null>(cachedContent);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open || cachedContent !== null) return;
    let cancelled = false;

    fetch("/llms.txt")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((text) => {
        cachedContent = text;
        if (!cancelled) {
          setContent(text);
          setError(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  return {
    content,
    loading: open && content === null && !error,
    error,
  };
}
