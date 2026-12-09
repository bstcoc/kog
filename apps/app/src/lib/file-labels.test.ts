import { describe, expect, test } from "bun:test";
import { isHotspot } from "./file-labels";
import type { FileHealth } from "./types";

function file(risk: number, churn: number, loc: number): FileHealth {
  return {
    path: "src/app/main.ts",
    diff_status: "unchanged",
    risk_score: risk,
    risk_tier: "low",
    reasons: [],
    signals: {
      churn_90d: churn,
      loc,
      max_indent_depth: 0,
      avg_indent_depth: 0,
      lines_added: 0,
      lines_deleted: 0,
      has_paired_test: false,
      test_touched_in_diff: false,
      sensitive_zones: [],
    },
  };
}

describe("isHotspot", () => {
  test("accepts a medium Risk Score", () => {
    expect(isHotspot(file(30, 0, 10))).toBe(true);
  });

  test("accepts churn combined with size", () => {
    expect(isHotspot(file(5, 2, 120))).toBe(true);
  });

  test("rejects churn without size", () => {
    expect(isHotspot(file(5, 9, 40))).toBe(false);
  });
});

