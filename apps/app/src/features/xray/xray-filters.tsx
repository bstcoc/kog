import { SearchInput, Select, type SelectOption } from "@kog/ui";
import { useMemo } from "react";

type XrayFiltersProps = {
  districts: string[];
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  compact?: boolean;
};

export function XrayFilters({
  districts,
  selectedDistrict,
  onSelectDistrict,
  query,
  onQueryChange,
  compact = false,
}: XrayFiltersProps) {
  const districtOptions = useMemo<SelectOption[]>(
    () => [
      { value: "all", label: `All districts (${districts.length})` },
      ...districts.map((d) => ({ value: d, label: d })),
    ],
    [districts],
  );

  return (
    <>
      <SearchInput
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder={compact ? "Search city..." : "Search files..."}
        aria-label="Search repository files"
        className={
          compact
            ? "h-8 w-44 rounded-md border-transparent bg-muted/60 text-xs focus-visible:border-border focus-visible:bg-background"
            : "w-56"
        }
      />
      <Select
        ariaLabel="Filter by district"
        value={selectedDistrict}
        onValueChange={onSelectDistrict}
        options={districtOptions}
        className={compact ? "h-8 rounded-md bg-background text-xs" : undefined}
      />
    </>
  );
}
