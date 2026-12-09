import type { AppSection } from "./floating-dock";

type DockItemProps = {
  value: AppSection;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  highlightBadge?: boolean;
  active: boolean;
  onClick: () => void;
};

export function DockItem({
  value,
  icon,
  label,
  badge,
  highlightBadge = false,
  active,
  onClick,
}: DockItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      data-section={value}
      className={`kog-btn relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-[13px] font-medium ${
        active
          ? "text-background"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && (
        <span
          className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
            active
              ? "bg-background/15 text-background"
              : highlightBadge
                ? "bg-primary/12 text-primary"
                : "bg-muted text-muted-foreground"
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
