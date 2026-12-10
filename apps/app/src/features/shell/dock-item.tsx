import { Badge, Button } from "@kog/ui";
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
    <Button
      variant="ghost"
      size="md"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      data-section={value}
      className={`relative gap-2 px-3 ${
        active
          ? "text-background hover:bg-transparent hover:text-background"
          : ""
      }`}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && (
        <Badge
          variant={highlightBadge ? "default" : "secondary"}
          className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
            active ? "bg-background/15 text-background" : ""
          }`}
        >
          {badge}
        </Badge>
      )}
    </Button>
  );
}
