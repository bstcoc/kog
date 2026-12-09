import { RiskBadge } from "@kog/ui";
import type { PaletteItem } from "./palette-items";
import { PaletteIcon } from "./palette-icon";

type PaletteRowProps = {
  item: PaletteItem;
  active: boolean;
  onHover: () => void;
  onRun: () => void;
};

export function PaletteRow({ item, active, onHover, onRun }: PaletteRowProps) {
  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onClick={onRun}
      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[13px] ${
        active ? "bg-muted text-foreground" : "text-foreground/85"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <PaletteIcon icon={item.icon} />
        <span className={`truncate ${item.file ? "text-xs" : ""}`}>
          {item.label}
        </span>
      </span>
      {item.file ? (
        <RiskBadge tier={item.file.risk_tier} score={item.file.risk_score} />
      ) : (
        item.hint && (
          <span className="text-xs text-muted-foreground">{item.hint}</span>
        )
      )}
    </button>
  );
}
