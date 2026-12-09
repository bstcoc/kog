import type { FileHealth, ScopeRequest } from "../../lib/types";
import type { AppSection } from "../shell/floating-dock";

export type PaletteIconName =
  "home" | "radar" | "notes" | "xray" | "scope" | "file";

export type PaletteItem = {
  id: string;
  label: string;
  hint?: string;
  file?: FileHealth;
  icon: PaletteIconName;
  run: () => void;
};

export type PaletteActions = {
  files: FileHealth[];
  onSelectFile: (file: FileHealth) => void;
  onSwitchSection: (section: AppSection) => void;
  onChangeScope: (scope: ScopeRequest) => void;
  onRefresh: () => void;
};

type PaletteSources = PaletteActions & { query: string };

export function buildPaletteItems({
  query,
  files,
  onSelectFile,
  onSwitchSection,
  onChangeScope,
  onRefresh,
}: PaletteSources): PaletteItem[] {
  const actions: PaletteItem[] = [
    {
      id: "act:home",
      label: "Go to Home",
      hint: "Navigate",
      icon: "home",
      run: () => onSwitchSection("home"),
    },
    {
      id: "act:radar",
      label: "Go to Review Radar",
      hint: "Review",
      icon: "radar",
      run: () => onSwitchSection("radar"),
    },
    {
      id: "act:notes",
      label: "Go to Review Notes",
      hint: "Review",
      icon: "notes",
      run: () => onSwitchSection("notes"),
    },
    {
      id: "act:xray",
      label: "Go to Codebase X-Ray",
      hint: "Health",
      icon: "xray",
      run: () => onSwitchSection("xray"),
    },
    {
      id: "act:scope:auto",
      label: "Set Diff Scope: Auto",
      hint: "Scope",
      icon: "scope",
      run: () => onChangeScope("auto"),
    },
    {
      id: "act:scope:working",
      label: "Set Diff Scope: Working Tree",
      hint: "Scope",
      icon: "scope",
      run: () => onChangeScope("working"),
    },
    {
      id: "act:scope:branch",
      label: "Set Diff Scope: Branch",
      hint: "Scope",
      icon: "scope",
      run: () => onChangeScope("branch"),
    },
    {
      id: "act:refresh",
      label: "Rescan Repository",
      hint: "Action",
      icon: "scope",
      run: onRefresh,
    },
  ];

  const q = query.trim().toLowerCase();
  const matchedActions = q
    ? actions.filter((a) => a.label.toLowerCase().includes(q))
    : actions;

  const matchedFiles: PaletteItem[] = files
    .filter((f) => !q || f.path.toLowerCase().includes(q))
    .slice(0, 14)
    .map((file) => ({
      id: `file:${file.path}`,
      label: file.path,
      file,
      icon: "file",
      run: () => onSelectFile(file),
    }));

  return [...matchedActions, ...matchedFiles];
}
