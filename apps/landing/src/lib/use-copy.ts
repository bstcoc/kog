import { useEffect, useRef, useState } from "react";

const RESET_MS = 1800;

export function useCopy(text: string): { copied: boolean; copy: () => void } {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  function copy() {
    if (!navigator.clipboard) return;
    try {
      void navigator.clipboard.writeText(text).then(
        () => {
          window.clearTimeout(resetTimer.current);
          setCopied(true);
          resetTimer.current = window.setTimeout(() => setCopied(false), RESET_MS);
        },
        () => setCopied(false),
      );
    } catch {
      setCopied(false);
    }
  }

  return { copied, copy };
}
