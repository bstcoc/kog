const SEMVER_PATTERN = /^(\d+)\.(\d+)\.(\d+)$/;
const CARGO_VERSION_PATTERN = /(\[workspace\.package\][\s\S]*?^version\s*=\s*")([^"]+)(")/m;
const PACKAGE_VERSION_PATTERN = /^(\s*"version"\s*:\s*")([^"]+)(")/m;
const LANDING_VERSION_PATTERN = /("softwareVersion"\s*:\s*")([^"]+)(")/;
const CHANGELOG_HEADING_PATTERN = /^## \[(\d+\.\d+\.\d+)\]/m;

export type VersionSource = {
  label: string;
  version: string;
};

export function isValidSemver(value: string): boolean {
  return SEMVER_PATTERN.test(value);
}

export function resolveNextVersion(current: string, spec: string): string {
  const parsed = SEMVER_PATTERN.exec(current);
  if (!parsed) {
    throw new Error(`Invalid current version: ${current}`);
  }
  const major = Number(parsed[1]);
  const minor = Number(parsed[2]);
  const patch = Number(parsed[3]);

  if (spec === "patch") return `${major}.${minor}.${patch + 1}`;
  if (spec === "minor") return `${major}.${minor + 1}.0`;
  if (spec === "major") return `${major + 1}.0.0`;
  if (isValidSemver(spec)) return spec;

  throw new Error(`Invalid version bump spec "${spec}". Use patch, minor, major, or X.Y.Z.`);
}

export function readCargoWorkspaceVersion(toml: string): string {
  const match = CARGO_VERSION_PATTERN.exec(toml);
  if (!match?.[2]) {
    throw new Error("Could not find [workspace.package] version in Cargo.toml");
  }
  return match[2];
}

export function updateCargoWorkspaceVersion(toml: string, nextVersion: string): string {
  if (!CARGO_VERSION_PATTERN.test(toml)) {
    throw new Error("Could not find [workspace.package] version in Cargo.toml");
  }
  return toml.replace(CARGO_VERSION_PATTERN, `$1${nextVersion}$3`);
}

export function readCargoLockCrateVersion(lock: string, crateName: string): string {
  const pattern = new RegExp(
    `\\[\\[package\\]\\]\\s*\\nname = "${escapeRegex(crateName)}"\\s*\\nversion = "([^"]+)"`,
  );
  const match = pattern.exec(lock);
  if (!match?.[1]) {
    throw new Error(`Could not find crate "${crateName}" version in Cargo.lock`);
  }
  return match[1];
}

export function readPackageJsonVersion(raw: string): string {
  const match = PACKAGE_VERSION_PATTERN.exec(raw);
  if (!match?.[2]) {
    throw new Error("Could not find version field in package.json");
  }
  return match[2];
}

export function updatePackageJsonVersion(raw: string, nextVersion: string): string {
  if (!PACKAGE_VERSION_PATTERN.test(raw)) {
    throw new Error("Could not find version field in package.json");
  }
  return raw.replace(PACKAGE_VERSION_PATTERN, `$1${nextVersion}$3`);
}

export function readLandingVersion(html: string): string {
  const match = LANDING_VERSION_PATTERN.exec(html);
  if (!match?.[2]) {
    throw new Error("Could not find softwareVersion in apps/landing/index.html");
  }
  return match[2];
}

export function updateLandingVersion(html: string, nextVersion: string): string {
  if (!LANDING_VERSION_PATTERN.test(html)) {
    throw new Error("Could not find softwareVersion in apps/landing/index.html");
  }
  return html.replace(LANDING_VERSION_PATTERN, `$1${nextVersion}$3`);
}

export function readLatestChangelogVersion(markdown: string): string {
  const match = CHANGELOG_HEADING_PATTERN.exec(markdown);
  if (!match?.[1]) {
    throw new Error("Could not find a released version heading in CHANGELOG.md");
  }
  return match[1];
}

export function extractChangelogNotes(markdown: string, version: string): string | null {
  const clean = version.startsWith("v") ? version.slice(1) : version;
  const heading = new RegExp(`^## \\[${escapeRegex(clean)}\\][^\\n]*\\n`, "m");
  const match = heading.exec(markdown);
  if (!match) return null;

  const rest = markdown.slice(match.index + match[0].length);
  const endMatch = /^(?:## \[|\[[^\]]+\]:\s)/m.exec(rest);
  const section = endMatch ? rest.slice(0, endMatch.index) : rest;
  const trimmed = section.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function promoteChangelog(
  markdown: string,
  nextVersion: string,
  date: string,
  repoUrl: string,
): string {
  const existingHeading = new RegExp(`^## \\[${escapeRegex(nextVersion)}\\]`, "m");
  if (existingHeading.test(markdown)) {
    return markdown;
  }

  const unreleasedPattern = /^## \[Unreleased\]\s*\n/m;
  const unreleasedMatch = unreleasedPattern.exec(markdown);
  if (!unreleasedMatch) {
    throw new Error("Could not find ## [Unreleased] section in CHANGELOG.md");
  }

  const previousVersion = CHANGELOG_HEADING_PATTERN.exec(markdown)?.[1] ?? null;
  const bodyStart = unreleasedMatch.index + unreleasedMatch[0].length;
  const afterUnreleased = markdown.slice(bodyStart);
  const nextBoundary = /^(?:## \[|\[[^\]]+\]:\s)/m.exec(afterUnreleased);
  const bodyEnd = nextBoundary ? bodyStart + nextBoundary.index : markdown.length;

  const unreleasedBody = markdown.slice(bodyStart, bodyEnd).trim();
  const promotedBody = unreleasedBody.length > 0 ? unreleasedBody : "_No notable changes recorded._";

  const prefix = markdown.slice(0, unreleasedMatch.index);
  const suffix = markdown.slice(bodyEnd);
  const promoted = `${prefix}## [Unreleased]\n\n## [${nextVersion}] - ${date}\n\n${promotedBody}\n\n${suffix}`;

  return updateChangelogLinks(promoted, nextVersion, previousVersion, repoUrl);
}

function updateChangelogLinks(
  markdown: string,
  nextVersion: string,
  previousVersion: string | null,
  repoUrl: string,
): string {
  const cleanRepo = repoUrl.replace(/\/+$/, "");
  const unreleasedLine = `[Unreleased]: ${cleanRepo}/compare/v${nextVersion}...HEAD`;
  const versionLine = previousVersion
    ? `[${nextVersion}]: ${cleanRepo}/compare/v${previousVersion}...v${nextVersion}`
    : `[${nextVersion}]: ${cleanRepo}/releases/tag/v${nextVersion}`;

  const unreleasedLinkPattern = /^\[Unreleased\]:.*$/m;
  if (unreleasedLinkPattern.test(markdown)) {
    return markdown.replace(unreleasedLinkPattern, `${unreleasedLine}\n${versionLine}`);
  }
  return `${markdown.trimEnd()}\n\n${unreleasedLine}\n${versionLine}\n`;
}

export function checkVersionSync(sources: VersionSource[]): string[] {
  const expected = sources[0]?.version;
  if (!expected) return ["No version sources provided"];
  const mismatches: string[] = [];
  for (const source of sources) {
    if (source.version !== expected) {
      mismatches.push(`${source.label}: ${source.version} (expected ${expected})`);
    }
  }
  return mismatches;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
