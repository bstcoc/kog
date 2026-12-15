import type {
  DiffScope,
  FileHealth,
  ReviewNote,
  ScopeRequest,
} from "../../lib/types";
import { Button, EmptyState } from "@kog/ui";
import { GitBranch, Radar } from "lucide-react";
import { RadarFilePanel } from "./radar-file-panel";
import { RadarList } from "./radar-list";

type RadarViewProps = {
  files: FileHealth[];
  snapshotRevision: number;
  scope: ScopeRequest;
  activeScope: DiffScope;
  selectedPath: string | null;
  onSelectPath: (path: string) => void;
  reviewedSet: Set<string>;
  notes: ReviewNote[];
  onToggleReviewed: (path: string) => Promise<void>;
  onAddNote: (path: string, line: number | null, body: string) => Promise<void>;
  onRemoveNote: (id: string) => Promise<void>;
  onChangeScope: (scope: ScopeRequest) => void;
};

export function RadarView({
  files,
  snapshotRevision,
  scope,
  activeScope,
  selectedPath,
  onSelectPath,
  reviewedSet,
  notes,
  onToggleReviewed,
  onAddNote,
  onRemoveNote,
  onChangeScope,
}: RadarViewProps) {
  const changedFiles = files.filter((f) => f.diff_status !== "unchanged");

  if (changedFiles.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 pb-28">
        <EmptyState
          icon={<Radar className="h-5 w-5" />}
          heading={`No changes in the ${activeScope === "branch" ? "branch" : "working tree"} Diff Scope`}
          description="Review Radar ranks changed files by Risk Score. Edit some code or compare your branch against its base."
          action={
            scope !== "branch" ? (
              <Button variant="outline" onClick={() => onChangeScope("branch")}>
                <GitBranch className="h-4 w-4" />
                <span>Compare branch</span>
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  const activeFile =
    changedFiles.find((f) => f.path === selectedPath) ?? changedFiles[0];
  if (!activeFile) return null;

  return (
    <div className="flex min-h-0 flex-1">
      <RadarList
        files={changedFiles}
        activeScope={activeScope}
        activePath={activeFile.path}
        reviewedSet={reviewedSet}
        onSelectFile={onSelectPath}
      />
      <RadarFilePanel
        key={`${snapshotRevision}:${scope}:${activeFile.path}`}
        files={changedFiles}
        activeFile={activeFile}
        scope={scope}
        reviewedSet={reviewedSet}
        notes={notes}
        onSelectFile={onSelectPath}
        onToggleReviewed={onToggleReviewed}
        onAddNote={onAddNote}
        onRemoveNote={onRemoveNote}
      />
    </div>
  );
}
