import { GitBranch } from "lucide-react";

export function GitUnavailableBanner() {
  return (
    <p
      role="status"
      className="flex max-w-md items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-[13px] text-muted-foreground"
    >
      <GitBranch className="h-4 w-4 shrink-0" />
      No git repository found here or in nested folders: churn and diff Risk
      Signals are unavailable.
    </p>
  );
}
