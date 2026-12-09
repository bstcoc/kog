import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

function parsePort(argv: string[]): string {
  const idx = argv.indexOf("--port");
  const value = idx >= 0 ? argv[idx + 1] : undefined;
  if (!value || !/^\d+$/.test(value)) {
    throw new Error("Usage: bun run tools/e2e-fixture-server.ts --port <PORT>");
  }
  return value;
}

function git(cwd: string, args: string[]): void {
  execFileSync("git", ["-C", cwd, ...args], { stdio: "ignore" });
}

function createFixtureRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "kog-e2e-repo-"));
  git(root, ["init", "-b", "main"]);
  git(root, ["config", "user.email", "kog-e2e@example.com"]);
  git(root, ["config", "user.name", "KOG E2E"]);

  mkdirSync(join(root, "src/auth"), { recursive: true });
  mkdirSync(join(root, "src/utils"), { recursive: true });
  mkdirSync(join(root, "docs"), { recursive: true });

  writeFileSync(join(root, "src/auth/session.ts"), "export const v = 1;\n");
  writeFileSync(join(root, "src/utils/format.ts"), "export const fmt = (s: string) => s.trim();\n");
  writeFileSync(join(root, "src/utils/format.test.ts"), "export const ok = true;\n");
  writeFileSync(join(root, "docs/README.md"), "# Demo Repo\n");
  git(root, ["add", "-A"]);
  git(root, ["commit", "-m", "initial commit"]);

  for (let i = 2; i <= 7; i += 1) {
    writeFileSync(join(root, "src/auth/session.ts"), `export const v = ${i};\n`);
    git(root, ["add", "src/auth/session.ts"]);
    git(root, ["commit", "-m", `churn ${i}`]);
  }

  const lines = Array.from(
    { length: 130 },
    (_, i) => `export const tokenCheck_${i} = ${i};`,
  ).join("\n");
  writeFileSync(
    join(root, "src/auth/session.ts"),
    `export function verifySession(token: string) {\n  if (token.length > 0) {\n    return true;\n  }\n  return false;\n}\n${lines}\n`,
  );
  writeFileSync(
    join(root, "src/utils/format.ts"),
    "export const fmt = (s: string) => s.trim().toLowerCase();\n",
  );
  writeFileSync(
    join(root, "src/utils/format.test.ts"),
    "export const ok = true;\nexport const checked = true;\n",
  );

  return root;
}

const port = parsePort(process.argv.slice(2));
const kogBin = resolve(process.cwd(), "target/debug/kog");
if (!existsSync(kogBin)) {
  throw new Error(`Missing compiled binary at ${kogBin}. Run 'cargo build --bin kog' first.`);
}

const fixtureRoot = createFixtureRepo();
const child = spawn(kogBin, ["--no-open", "--port", port, fixtureRoot], {
  stdio: "inherit",
  env: { ...process.env, KOG_NO_UPDATE_CHECK: "1" },
});

function shutdown(signal: NodeJS.Signals) {
  child.kill(signal);
  rmSync(fixtureRoot, { recursive: true, force: true });
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

child.on("exit", (code) => {
  rmSync(fixtureRoot, { recursive: true, force: true });
  process.exit(code ?? 0);
});
