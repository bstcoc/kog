import { describe, expect, test } from "bun:test";
import {
  checkVersionSync,
  extractChangelogNotes,
  isValidSemver,
  promoteChangelog,
  readCargoLockCrateVersion,
  readCargoWorkspaceVersion,
  readLandingVersion,
  readLatestChangelogVersion,
  readPackageJsonVersion,
  resolveNextVersion,
  updateCargoWorkspaceVersion,
  updateLandingVersion,
  updatePackageJsonVersion,
} from "./version-utils";

const SAMPLE_CHANGELOG = `# Changelog

## [Unreleased]

### Added

- Real server restart on update.

## [0.2.1] - 2026-12-09

### Changed

- Simplified X-Ray views.

[Unreleased]: https://github.com/bstcoc/kog/compare/v0.2.1...HEAD
[0.2.1]: https://github.com/bstcoc/kog/compare/v0.2.0...v0.2.1
`;

describe("semver calculation", () => {
  test("validates strict X.Y.Z semver", () => {
    expect(isValidSemver("0.2.2")).toBe(true);
    expect(isValidSemver("10.20.30")).toBe(true);
    expect(isValidSemver("v0.2.2")).toBe(false);
    expect(isValidSemver("0.2")).toBe(false);
  });

  test("resolves patch, minor, major, and explicit versions", () => {
    expect(resolveNextVersion("0.2.1", "patch")).toBe("0.2.2");
    expect(resolveNextVersion("0.2.1", "minor")).toBe("0.3.0");
    expect(resolveNextVersion("0.2.1", "major")).toBe("1.0.0");
    expect(resolveNextVersion("0.2.1", "1.4.0")).toBe("1.4.0");
  });

  test("rejects invalid bump specifiers", () => {
    expect(() => resolveNextVersion("0.2.1", "beta")).toThrow();
    expect(() => resolveNextVersion("invalid", "patch")).toThrow();
  });
});

describe("manifest version readers and updaters", () => {
  test("reads and updates Cargo.toml workspace.package version", () => {
    const toml = `[workspace]\nmembers = ["crates/kog-core"]\n\n[workspace.package]\nversion = "0.2.1"\nedition = "2021"\n`;
    expect(readCargoWorkspaceVersion(toml)).toBe("0.2.1");
    expect(updateCargoWorkspaceVersion(toml, "0.2.2")).toContain('version = "0.2.2"');
  });

  test("reads Cargo.lock crate version", () => {
    const lock = `[[package]]\nname = "kog-cli"\nversion = "0.2.1"\n\n[[package]]\nname = "kog-core"\nversion = "0.2.1"\n`;
    expect(readCargoLockCrateVersion(lock, "kog-cli")).toBe("0.2.1");
    expect(readCargoLockCrateVersion(lock, "kog-core")).toBe("0.2.1");
  });

  test("reads and updates package.json version", () => {
    const pkg = `{\n  "name": "@kog/app",\n  "version": "0.2.1"\n}\n`;
    expect(readPackageJsonVersion(pkg)).toBe("0.2.1");
    expect(updatePackageJsonVersion(pkg, "0.2.2")).toContain('"version": "0.2.2"');
  });

  test("reads and updates landing JSON-LD softwareVersion", () => {
    const html = `<script>{"softwareVersion": "0.2.1"}</script>`;
    expect(readLandingVersion(html)).toBe("0.2.1");
    expect(updateLandingVersion(html, "0.2.2")).toContain('"softwareVersion": "0.2.2"');
  });
});

describe("CHANGELOG.md helpers", () => {
  test("reads the latest released version", () => {
    expect(readLatestChangelogVersion(SAMPLE_CHANGELOG)).toBe("0.2.1");
  });

  test("promotes Unreleased into the target version and updates compare links", () => {
    const promoted = promoteChangelog(
      SAMPLE_CHANGELOG,
      "0.2.2",
      "2026-12-09",
      "https://github.com/bstcoc/kog",
    );
    expect(promoted).toContain("## [Unreleased]\n\n## [0.2.2] - 2026-12-09\n\n### Added");
    expect(promoted).toContain(
      "[Unreleased]: https://github.com/bstcoc/kog/compare/v0.2.2...HEAD",
    );
    expect(promoted).toContain(
      "[0.2.2]: https://github.com/bstcoc/kog/compare/v0.2.1...v0.2.2",
    );
    expect(readLatestChangelogVersion(promoted)).toBe("0.2.2");
  });

  test("is idempotent when the version heading already exists", () => {
    const once = promoteChangelog(
      SAMPLE_CHANGELOG,
      "0.2.2",
      "2026-12-09",
      "https://github.com/bstcoc/kog",
    );
    const twice = promoteChangelog(
      once,
      "0.2.2",
      "2026-12-09",
      "https://github.com/bstcoc/kog",
    );
    expect(twice).toBe(once);
  });

  test("extracts notes for a specific version with or without v prefix", () => {
    expect(extractChangelogNotes(SAMPLE_CHANGELOG, "0.2.1")).toBe(
      "### Changed\n\n- Simplified X-Ray views.",
    );
    expect(extractChangelogNotes(SAMPLE_CHANGELOG, "v0.2.1")).toBe(
      "### Changed\n\n- Simplified X-Ray views.",
    );
    expect(extractChangelogNotes(SAMPLE_CHANGELOG, "9.9.9")).toBeNull();
  });
});

describe("checkVersionSync", () => {
  test("passes when all sources match and reports mismatches otherwise", () => {
    expect(
      checkVersionSync([
        { label: "Cargo.toml", version: "0.2.2" },
        { label: "CHANGELOG.md", version: "0.2.2" },
      ]),
    ).toEqual([]);

    expect(
      checkVersionSync([
        { label: "Cargo.toml", version: "0.2.2" },
        { label: "CHANGELOG.md", version: "0.2.1" },
      ]),
    ).toEqual(["CHANGELOG.md: 0.2.1 (expected 0.2.2)"]);
  });
});
