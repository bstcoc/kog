export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  badge?: string | number;
};

type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-0.5 rounded-md bg-muted p-0.5"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`kog-btn inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 text-[13px] font-medium ${
              active
                ? "border border-border bg-background text-foreground"
                : "border border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span className="text-xs font-normal text-muted-foreground tabular-nums">
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
