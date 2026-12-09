import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const SCOPES = ["apps/app/src", "packages/ui/src", "packages/demo/src", "apps/promo/src", "apps/landing/src"];
const WINDOW = 4;
const MIN_LINE_LENGTH = 12;
const MIN_WINDOW_LENGTH = 140;

const CODE_EXTENSIONS = [".ts", ".tsx"];
const ASSET_EXTENSIONS = [".svg", ".png", ".jpg", ".webp", ".mp4"];

function walk(dir: string, extensions: string[], out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, extensions, out);
    else if (extensions.includes(extname(entry))) out.push(full);
  }
  return out;
}

function isSignificant(line: string): boolean {
  return line.length >= MIN_LINE_LENGTH && !line.startsWith("import ") && !line.startsWith("} from ");
}

const cwd = process.cwd();
const seen = new Map<string, string>();
const hits = new Set<string>();

for (const scope of SCOPES) {
  for (const file of walk(join(cwd, scope), CODE_EXTENSIONS)) {
    const rel = relative(cwd, file);
    const lines = readFileSync(file, "utf8").split("\n").map((line) => line.trim());
    for (let i = 0; i + WINDOW <= lines.length; i += 1) {
      const slice = lines.slice(i, i + WINDOW);
      if (!slice.every(isSignificant)) continue;
      const key = slice.join("\n");
      if (key.length < MIN_WINDOW_LENGTH) continue;
      const location = `${rel}:${i + 1}`;
      const first = seen.get(key);
      if (first === undefined) seen.set(key, location);
      else if (first.split(":")[0] !== rel || Math.abs(Number(first.split(":")[1]) - i - 1) >= WINDOW) {
        hits.add(`${location} duplicates ${first}`);
      }
    }
  }
}

const assetOwners = new Map<string, string>();
for (const scope of SCOPES) {
  for (const file of walk(join(cwd, scope), ASSET_EXTENSIONS)) {
    const rel = relative(cwd, file);
    const digest = createHash("sha256").update(readFileSync(file)).digest("hex");
    const first = assetOwners.get(digest);
    if (first === undefined) assetOwners.set(digest, rel);
    else hits.add(`${rel} is the same asset as ${first} (import it from @kog/ui)`);
  }
}

if (hits.size > 0) {
  console.error("Duplication check failed (extract a shared component, hook or helper):");
  for (const hit of hits) console.error(`  ${hit}`);
  process.exit(1);
}
console.log("check-duplication: OK");
