import { Button, KogLogo, Select } from "@kog/ui";
import { RefreshCw } from "lucide-react";
import { SCOPE_LABELS } from "../../lib/file-labels";
import type { DiffScope, ScopeRequest } from "../../lib/types";
import { useUpdateState } from "../../lib/use-update-state";
import { UpdateButton } from "./update-button";

type AppHeaderProps = {
  immersive: boolean;
  repoName: string;
  scope: ScopeRequest;
  activeScope: DiffScope;
  refreshing: boolean;
  onGoHome: () => void;
  onChangeScope: (scope: ScopeRequest) => void;
  onRescan: () => void;
};

export function AppHeader({
  immersive,
  repoName,
  scope,
  activeScope,
  refreshing,
  onGoHome,
  onChangeScope,
  onRescan,
}: AppHeaderProps) {
  const { update, install, restart } = useUpdateState();
  return (
    <header
      className={`z-20 flex h-13 shrink-0 items-center justify-between gap-4 px-5 ${
        immersive
          ? "pointer-events-none absolute inset-x-0 top-0"
          : "border-b border-border bg-background/95 backdrop-blur-sm"
      }`}
    >
      <div
        className={`pointer-events-auto flex items-center gap-2 rounded-lg px-3 py-1.5 ${
          immersive ? "kog-floating" : "-ml-3"
        }`}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={onGoHome}
          aria-label="Go to Home"
          className="h-auto gap-2 px-1 py-0.5 text-[13px] font-semibold tracking-tight text-foreground hover:bg-transparent hover:text-primary"
        >
          <KogLogo className="h-4.5 w-4.5" />
          {repoName}
        </Button>
        <span className="text-border">/</span>
        <Select
          ariaLabel="Diff Scope"
          value={scope}
          onValueChange={(next) => onChangeScope(next as ScopeRequest)}
          triggerLabel={
            scope === "auto" ? `Auto · ${activeScope}` : SCOPE_LABELS[scope]
          }
          options={[
            { value: "auto", label: `Auto (${activeScope})` },
            { value: "working", label: SCOPE_LABELS.working },
            { value: "branch", label: SCOPE_LABELS.branch },
          ]}
          className="h-7 gap-1.5 border-transparent bg-transparent px-2 text-xs text-muted-foreground hover:text-foreground"
        />
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        <UpdateButton update={update} onInstall={install} onRestart={restart} />
        <Button
          variant="outline"
          size="sm"
          onClick={onRescan}
          aria-label="Rescan repository"
          className="kog-floating rounded-lg"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${
              refreshing ? "animate-spin [animation-duration:600ms]" : ""
            }`}
          />
          <span>Rescan</span>
        </Button>
      </div>
    </header>
  );
}
