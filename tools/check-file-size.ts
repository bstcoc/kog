import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const MAX_LINES = 300;
const ROOTS = ["apps", "packages", "crates", "tools"];
const EXTENSIONS = new Set([".ts", ".tsx", ".rs", ".css"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "target", ".turbo"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, out);
    } else if (EXTENSIONS.has(extname(entry))) {
      out.push(full);
    }
  }
  return out;
}

const cwd = process.cwd();
const violations: { file: string; lines: number }[] = [];

for (const root of ROOTS) {
  const fullRoot = join(cwd, root);
  try {
    if (!statSync(fullRoot).isDirectory()) continue;
  } catch {
    continue;
  }
  for (const file of walk(fullRoot)) {
    const content = readFileSync(file, "utf8");
    const lines = content.split("\n").length;
    if (lines > MAX_LINES) {
      violations.push({ file: relative(cwd, file), lines });
    }
  }
}

if (violations.length > 0) {
  console.error(`File size limit exceeded (max ${MAX_LINES} lines):`);
  for (const v of violations) {
    console.error(`  ${v.file}: ${v.lines} lines`);
  }
  process.exit(1);
}

console.log(`check-file-size: OK (all source files <= ${MAX_LINES} lines)`);
