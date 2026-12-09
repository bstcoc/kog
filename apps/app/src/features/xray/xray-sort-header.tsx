import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

type SortHeaderProps = {
  label: string;
  active: boolean;
  asc: boolean;
  onClick: () => void;
};

export function SortHeader({ label, active, asc, onClick }: SortHeaderProps) {
  const ariaSort = active ? (asc ? "ascending" : "descending") : "none";
  return (
    <th aria-sort={ariaSort} className="px-4 py-3 font-medium">
      <button
        type="button"
        onClick={onClick}
        className={`kog-btn inline-flex cursor-pointer items-center gap-1 hover:text-foreground ${
          active ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        <span>{label}</span>
        {active ? (
          asc ? (
            <ArrowUp className="h-3.5 w-3.5" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5" />
          )
        ) : (
          <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
        )}
      </button>
    </th>
  );
}
