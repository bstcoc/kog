import type { DiffStatus, RiskTier } from "@kog/ui";

export type ScopeRequest = "auto" | "working" | "branch";
export type DiffScope = "working" | "branch" | "none";

export type RiskSignals = {
  churn_90d: number;
  loc: number;
  max_indent_depth: number;
  avg_indent_depth: number;
  lines_added: number;
  lines_deleted: number;
  has_paired_test: boolean;
  paired_test_path?: string;
  test_touched_in_diff: boolean;
  sensitive_zones: string[];
};

export type FileHealth = {
  path: string;
  diff_status: DiffStatus;
  risk_score: number;
  risk_tier: RiskTier;
  reasons: string[];
  signals: RiskSignals;
};

export type ReviewState = {
  path: string;
  reviewed: boolean;
};

export type ReviewNote = {
  id: string;
  path: string;
  line: number | null;
  body: string;
};

export type Snapshot = {
  root: string;
  diff_scope: DiffScope;
  default_branch: string | null;
  git_available: boolean;
  files: FileHealth[];
};

export type UpdateStatus =
  | "disabled"
  | "checking"
  | "up-to-date"
  | "unavailable"
  | "available"
  | "installing"
  | "installed"
  | "restarting"
  | "error";

export type UpdateState = {
  status: UpdateStatus;
  current_version: string;
  latest_version: string | null;
  release_url: string | null;
  message: string | null;
};
