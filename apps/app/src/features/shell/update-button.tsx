import { Button, Tooltip } from "@kog/ui";
import { CircleCheck, Download, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { UpdateState } from "../../lib/types";

type UpdateButtonProps = {
  update: UpdateState | null;
  onInstall: () => void;
};

type UpdateView = {
  icon: ReactNode;
  label: string;
  hint: string;
  actionable: boolean;
};

function describe(update: UpdateState): UpdateView | null {
  const target = `v${update.latest_version ?? ""}`;
  switch (update.status) {
    case "available":
      return {
        icon: (
          <span className="relative inline-flex">
            <Download className="h-3.5 w-3.5" />
            <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-background" />
          </span>
        ),
        label: "Update",
        hint: `KOG ${target} is available (you have v${update.current_version}). Click to download and install.`,
        actionable: true,
      };
    case "installing":
      return {
        icon: <LoaderCircle className="h-3.5 w-3.5 animate-spin" />,
        label: "Updating…",
        hint: `Downloading and verifying KOG ${target}…`,
        actionable: false,
      };
    case "installed":
      return {
        icon: <CircleCheck className="h-3.5 w-3.5 text-primary" />,
        label: "Restart kog",
        hint: update.message ?? `Updated to ${target}. Restart kog to use it.`,
        actionable: false,
      };
    case "error":
      return {
        icon: <Download className="h-3.5 w-3.5 text-destructive" />,
        label: "Retry update",
        hint: `Update to ${target} failed: ${update.message ?? "unknown error"}. Click to retry.`,
        actionable: true,
      };
    default:
      return null;
  }
}

export function UpdateButton({ update, onInstall }: UpdateButtonProps) {
  const view = update ? describe(update) : null;
  if (!view) return null;
  return (
    <Tooltip content={<span className="block max-w-72">{view.hint}</span>} side="bottom">
      <Button
        variant="outline"
        size="sm"
        aria-label={view.hint}
        aria-disabled={!view.actionable}
        onClick={view.actionable ? onInstall : undefined}
        className={`kog-floating rounded-xl ${view.actionable ? "" : "cursor-default"}`}
      >
        {view.icon}
        <span>{view.label}</span>
      </Button>
    </Tooltip>
  );
}
