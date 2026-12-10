import { Dialog, Input, Kbd } from "@kog/ui";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildPaletteItems, type PaletteActions } from "./palette-items";
import { PaletteRow } from "./palette-row";

export type CommandPaletteProps = PaletteActions & {
  open: boolean;
  onClose: () => void;
};

export function CommandPaletteModal({
  open,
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
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    inputRef.current?.focus();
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
    if (e.key === "ArrowDown") {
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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Command palette"
      align="top"
      contentClassName="max-w-lg"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
          }}
          placeholder="Search files and actions…"
          aria-label="Command palette search"
          className="h-auto flex-1 border-0 bg-transparent px-0 text-sm focus-visible:border-transparent"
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
    </Dialog>
  );
}
