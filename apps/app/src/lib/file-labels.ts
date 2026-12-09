import type { DiffScope, FileHealth } from "./types";

export const SCOPE_LABELS: Record<DiffScope, string> = {
  working: "Working tree",
  branch: "Branch diff",
  none: "Clean",
};

export function testPairingLabel(file: FileHealth): string {
  if (!file.signals.has_paired_test) return "No paired test";
  return file.signals.test_touched_in_diff ? "Test updated" : "Test not updated";
}
