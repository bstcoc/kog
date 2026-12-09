export type DiffStatus = "unchanged" | "added" | "modified" | "deleted";

const STATUS_META: Record<DiffStatus, { label: string; style: string }> = {
  added: {
    label: "A",
    style: "bg-emerald-500/12 text-emerald-700",
  },
  modified: {
    label: "M",
    style: "bg-primary/12 text-primary",
  },
  deleted: {
    label: "D",
    style: "bg-risk-high/12 text-risk-high",
  },
  unchanged: {
    label: "",
    style: "",
  },
};

type DiffStatusBadgeProps = {
  status: DiffStatus;
};

export function DiffStatusBadge({ status }: DiffStatusBadgeProps) {
  const { label, style } = STATUS_META[status];
  return (
    <span
      aria-label={status === "unchanged" ? undefined : `Diff status: ${status}`}
      aria-hidden={status === "unchanged" || undefined}
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-semibold ${style}`}
    >
      {label}
    </span>
  );
}
