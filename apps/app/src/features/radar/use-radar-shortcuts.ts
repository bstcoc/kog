import { useEffect } from "react";

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

export function useRadarShortcuts(
  activePath: string,
  onStep: (delta: number) => void,
  onToggleReviewed: (path: string) => Promise<void>,
) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const delta = e.key === "j" ? 1 : e.key === "k" ? -1 : 0;
      if (delta !== 0) {
        onStep(delta);
      } else if (e.key === "r") {
        void onToggleReviewed(activePath);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePath, onStep, onToggleReviewed]);
}
