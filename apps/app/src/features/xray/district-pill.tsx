import { Tooltip } from "@kog/ui";

type DistrictPillProps = {
  district: string;
};

export function DistrictPill({ district }: DistrictPillProps) {
  return (
    <Tooltip content={district}>
      <span className="inline-block max-w-[180px] truncate rounded-full border border-border bg-muted px-2 py-0.5 align-middle text-[11.5px] whitespace-nowrap text-muted-foreground">
        {district}
      </span>
    </Tooltip>
  );
}
