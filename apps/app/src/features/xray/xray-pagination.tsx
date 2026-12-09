import { Button } from "@kog/ui";

type XrayPaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function XrayPagination({
  page,
  pageSize,
  total,
  onPageChange,
}: XrayPaginationProps) {
  const first = total === 0 ? 0 : page * pageSize + 1;
  const last = Math.min(total, (page + 1) * pageSize);
  const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);

  return (
    <nav
      aria-label="Table pagination"
      className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-[13px] text-muted-foreground"
    >
      <span className="tabular-nums" aria-live="polite">
        Showing {first}–{last} of {total}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= lastPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
