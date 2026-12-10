import { Alert } from "@kog/ui";
import { GitBranch } from "lucide-react";

export function GitUnavailableBanner() {
  return (
    <Alert
      role="status"
      variant="muted"
      className="max-w-md items-center gap-2 px-3 py-2 text-[13px]"
    >
      <GitBranch className="h-4 w-4 shrink-0" />
      <span>
        No git repository found here or in nested folders: churn and diff Risk
        Signals are unavailable.
      </span>
    </Alert>
  );
}
