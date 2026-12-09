import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  checkVersionSync,
  extractChangelogNotes,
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
  type VersionSource,
} from "./version-utils";

const REPO_URL = "https://github.com/bstcoc/kog";
const WORKSPACE_CRATES = ["kog-core", "kog-cli"];

function discoverWorkspacePackagePaths(root: string): string[] {
  const rootManifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
    workspaces?: string[];
  };
  const patterns = rootManifest.workspaces ?? [];
  const paths: string[] = [];

  for (const pattern of patterns) {
    if (!pattern.endsWith("/*")) {
      paths.push(join(pattern, "package.json"));
      continue;
    }
    const baseDir = pattern.slice(0, -2);
    const absBase = join(root, baseDir);
    for (const entry of readdirSync(absBase).sort()) {
      const candidate = join(absBase, entry, "package.json");
      try {
        if (statSync(candidate).isFile()) {
          paths.push(join(baseDir, entry, "package.json"));
        }
      } catch {
        continue;
      }
    }
  }
  return paths;
}

function collectVersionSources(root: string): VersionSource[] {
  const sources: VersionSource[] = [];
  const cargoToml = readFileSync(join(root, "Cargo.toml"), "utf8");
  sources.push({ label: "Cargo.toml", version: readCargoWorkspaceVersion(cargoToml) });

  const cargoLock = readFileSync(join(root, "Cargo.lock"), "utf8");
  for (const crateName of WORKSPACE_CRATES) {
    sources.push({
      label: `Cargo.lock (${crateName})`,
      version: readCargoLockCrateVersion(cargoLock, crateName),
    });
  }

  for (const relPath of discoverWorkspacePackagePaths(root)) {
    const raw = readFileSync(join(root, relPath), "utf8");
    sources.push({ label: relPath, version: readPackageJsonVersion(raw) });
  }

  const landingHtml = readFileSync(join(root, "apps/landing/index.html"), "utf8");
  sources.push({ label: "apps/landing/index.html", version: readLandingVersion(landingHtml) });

  const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf8");
  sources.push({ label: "CHANGELOG.md", version: readLatestChangelogVersion(changelog) });

  return sources;
}

function runSyncCheck(root: string): void {
  const sources = collectVersionSources(root);
  const mismatches = checkVersionSync(sources);
  if (mismatches.length > 0) {
    console.error("Version sync check failed:");
    for (const item of mismatches) {
      console.error(`  ${item}`);
    }
    process.exit(1);
  }
  console.log(`check-version: OK (v${sources[0]?.version}, ${sources.length} sources in sync)`);
}

function runCommand(command: string, args: string[], cwd: string): void {
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`Command failed: ${command} ${args.join(" ")}`);
  }
}

function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function runBump(root: string, spec: string): void {
  const cargoTomlPath = join(root, "Cargo.toml");
  const cargoToml = readFileSync(cargoTomlPath, "utf8");
  const currentVersion = readCargoWorkspaceVersion(cargoToml);
  const nextVersion = resolveNextVersion(currentVersion, spec);

  writeFileSync(cargoTomlPath, updateCargoWorkspaceVersion(cargoToml, nextVersion));

  const workspacePackages = discoverWorkspacePackagePaths(root);
  for (const relPath of workspacePackages) {
    const absPath = join(root, relPath);
    const raw = readFileSync(absPath, "utf8");
    writeFileSync(absPath, updatePackageJsonVersion(raw, nextVersion));
  }

  const landingPath = join(root, "apps/landing/index.html");
  const landingHtml = readFileSync(landingPath, "utf8");
  writeFileSync(landingPath, updateLandingVersion(landingHtml, nextVersion));

  const changelogPath = join(root, "CHANGELOG.md");
  const changelog = readFileSync(changelogPath, "utf8");
  writeFileSync(
    changelogPath,
    promoteChangelog(changelog, nextVersion, todayIsoDate(), REPO_URL),
  );

  runCommand("cargo", ["update", "--workspace", "--offline"], root);
  runCommand("bun", ["install", "--lockfile-only"], root);

  runSyncCheck(root);
  console.log(`Bumped KOG ${currentVersion} -> ${nextVersion}`);
  console.log(`Next step after commit & merge: git tag v${nextVersion} && git push origin v${nextVersion}`);
}

function runNotes(root: string, version: string): void {
  const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf8");
  const notes = extractChangelogNotes(changelog, version);
  if (!notes) {
    console.error(`No CHANGELOG.md entry found for version ${version}`);
    process.exit(1);
  }
  process.stdout.write(`${notes}\n`);
}

function main(): void {
  const root = process.cwd();
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "--help" || command === "-h") {
    console.log("Usage:");
    console.log("  bun run release:bump <patch|minor|major|X.Y.Z>");
    console.log("  bun run release:check");
    console.log("  bun run tools/bump-version.ts --notes <vX.Y.Z|X.Y.Z>");
    process.exit(command ? 0 : 1);
  }

  if (command === "--check") {
    runSyncCheck(root);
    return;
  }

  if (command === "--notes") {
    const target = args[1];
    if (!target) {
      console.error("Missing version argument for --notes");
      process.exit(1);
    }
    runNotes(root, target);
    return;
  }

  runBump(root, command);
}

main();
