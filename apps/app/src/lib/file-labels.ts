import type { DiffScope, FileHealth } from "./types";

export const SCOPE_LABELS: Record<DiffScope, string> = {
  working: "Working tree",
  branch: "Branch diff",
  none: "Clean",
};

export function testPairingLabel(file: FileHealth): string {
  if (!file.signals.has_paired_test) return "No paired test";
  return file.signals.test_touched_in_diff
    ? "Test updated"
    : "Test not updated";
}

export function districtOf(path: string): string {
  const parts = path.split("/");
  if (parts.length <= 1) return "root";
  if (parts.length >= 3) return `${parts[0]}/${parts[1]}`;
  return parts[0] ?? "root";
}

export function isHotspot(file: FileHealth): boolean {
  return (
    file.risk_score >= 30 ||
    (file.signals.churn_90d >= 2 && file.signals.loc >= 120)
  );
}

export function pathWithinDistrict(path: string): string {
  const prefix = `${districtOf(path)}/`;
  return path.startsWith(prefix) ? path.slice(prefix.length) : path;
}
