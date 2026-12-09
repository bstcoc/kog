import { Kbd } from "@kog/ui";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildPaletteItems, type PaletteActions } from "./palette-items";
import { PaletteRow } from "./palette-row";

export type CommandPaletteProps = PaletteActions & {
  open: boolean;
  onClose: () => void;
};

export function CommandPaletteModal({
  onClose,
  files,
  onSelectFile,
  onSwitchSection,
  onChangeScope,
  onRefresh,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    inputRef.current?.focus();
    return () => {
      previous?.focus();
    };
  }, []);

  const items = useMemo(
    () =>
      buildPaletteItems({
        query,
        files,
        onSelectFile,
        onSwitchSection,
        onChangeScope,
        onRefresh,
      }),
    [files, onChangeScope, onRefresh, onSelectFile, onSwitchSection, query],
  );

  const clampedIdx = Math.min(activeIdx, Math.max(0, items.length - 1));

  useEffect(() => {
    rowRefs.current[clampedIdx]?.scrollIntoView({ block: "nearest" });
  }, [clampedIdx]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Tab") {
      const container = dialogRef.current;
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = items[clampedIdx];
      if (item) {
        item.run();
        onClose();
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/10 px-4 pt-[14vh]"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-hairline bg-popover shadow-popover"
      >
        <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Search files and actions…"
            aria-label="Command palette search"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <Kbd>ESC</Kbd>
        </div>

        <ul className="max-h-80 overflow-y-auto p-1.5">
          {items.map((item, idx) => {
            const active = idx === clampedIdx;
            return (
              <li
                key={item.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
              >
                <PaletteRow
                  item={item}
                  active={active}
                  onHover={() => setActiveIdx(idx)}
                  onRun={() => {
                    item.run();
                    onClose();
                  }}
                />
              </li>
            );
          })}
          {items.length === 0 && (
            <li className="px-4 py-8 text-center text-[13px] text-muted-foreground">
              No matching files or commands.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
