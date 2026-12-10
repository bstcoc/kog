import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";

const ROOTS = ["apps", "packages", "crates", "tools", "tests"];
const EXTENSIONS = new Set([".ts", ".tsx", ".rs"]);
const KEBAB_FILENAME = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)+$/;
const SKIP_DIRS = new Set(["node_modules", "dist", "target", ".turbo"]);

const BANNED: { label: string; pattern: RegExp; skipTools?: boolean; only?: string[] }[] = [
  { label: "@ts-ignore / @ts-nocheck", pattern: /@ts-(ignore|nocheck)/ },
  { label: "eslint/oxlint disable", pattern: /(eslint|oxlint)-disable/ },
  { label: "explicit any", pattern: /\b(as\s+any|:\s*any\b)/ },
  { label: "console.log in source", pattern: /\bconsole\.log\(/, skipTools: true },
  { label: "unresolved TODO/FIXME", pattern: /\b(TODO|FIXME|XXX)\b/ },
  {
    label: "native form control (use @kog/ui)",
    pattern: /<(select|option|datalist|dialog|details|progress|meter)\b|type="(checkbox|radio|range|date|time|color|file)"/,
    skipTools: true,
  },
  { label: "monospace font (Inter only)", pattern: /\bfont-mono\b|monospace/, skipTools: true },
  { label: "native title tooltip", pattern: /<[a-z][a-z0-9]*\s[^>]*\btitle=/, skipTools: true },
  {
    label: "hard-coded visual value (use @kog/ui tokens: border-border, bg-risk-ramp, RISK_RAMP, FloatingPanel)",
    pattern: /shadow-\[|-\[(#|rgb|linear-gradient)|\/\[0?\.\d+\]|#[0-9a-fA-F]{6}\b|\b0x[0-9a-fA-F]{6}\b/,
    only: ["apps/app/", "apps/promo/", "apps/landing/"],
  },
  {
    label: "CSS shadow utility forbidden (zero box-shadows in design system)",
    pattern: /\b(shadow|drop-shadow)-(?!none\b)|\bbox-shadow\b/,
    only: [
      "apps/app/",
      "apps/promo/",
      "apps/landing/",
      "packages/ui/src/components/",
      "packages/ui/src/i18n/",
    ],
  },
  {
    label: "hairline token forbidden (use border-border or ring-border)",
    pattern: /\b(border|ring)-hairline\b/,
    only: [
      "apps/app/",
      "apps/promo/",
      "apps/landing/",
      "packages/ui/src/components/",
      "packages/ui/src/i18n/",
    ],
  },
  {
    label: "non-standard border-radius forbidden (use rounded-sm, rounded-md, rounded-lg, or rounded-full)",
    pattern: /\brounded-(?:[2-9]?xl|\[)/,
    only: [
      "apps/app/",
      "apps/promo/",
      "apps/landing/",
      "packages/ui/src/components/",
      "packages/ui/src/i18n/",
    ],
  },
];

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

function matchRustCharLiteral(content: string, start: number): number {
  if (content[start] !== "'") return 0;
  const first = content[start + 1];
  if (first === undefined || first === "\n" || first === "'") return 0;
  if (first === "\\") {
    const esc = content[start + 2];
    if (esc === "u" && content[start + 3] === "{") {
      for (let j = start + 4; j < content.length && j < start + 16; j += 1) {
        if (content[j] === "}") {
          return content[j + 1] === "'" ? j + 2 - start : 0;
        }
        if (content[j] === "\n") return 0;
      }
      return 0;
    }
    if (esc === "x") {
      return content[start + 5] === "'" ? 6 : 0;
    }
    return content[start + 3] === "'" ? 4 : 0;
  }
  const cp = content.codePointAt(start + 1);
  const len = cp !== undefined && cp > 0xffff ? 2 : 1;
  return content[start + 1 + len] === "'" ? 2 + len : 0;
}

function findCommentLines(content: string, isRust: boolean): number[] {
  const hitLines: number[] = [];
  let line = 1;
  let i = 0;
  let inDouble = false;
  let inSingle = false;
  let inTemplate = false;
  let inBlockComment = false;
  let rawHashes = -1;

  while (i < content.length) {
    const ch = content[i];
    const next = content[i + 1];

    if (ch === "\n") {
      line += 1;
      i += 1;
      continue;
    }

    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i += 2;
      } else {
        i += 1;
      }
      continue;
    }

    if (rawHashes >= 0) {
      if (ch === '"') {
        let matched = true;
        for (let h = 0; h < rawHashes; h += 1) {
          if (content[i + 1 + h] !== "#") {
            matched = false;
            break;
          }
        }
        if (matched) {
          i += 1 + rawHashes;
          rawHashes = -1;
          continue;
        }
      }
      i += 1;
      continue;
    }

    if (inDouble) {
      if (ch === "\\") i += 2;
      else {
        if (ch === '"') inDouble = false;
        i += 1;
      }
      continue;
    }

    if (inSingle) {
      if (ch === "\\") i += 2;
      else {
        if (ch === "'") inSingle = false;
        i += 1;
      }
      continue;
    }

    if (inTemplate) {
      if (ch === "\\") i += 2;
      else {
        if (ch === "`") inTemplate = false;
        i += 1;
      }
      continue;
    }

    if (isRust && ch === "r" && (next === '"' || next === "#")) {
      let h = 0;
      while (content[i + 1 + h] === "#") h += 1;
      if (content[i + 1 + h] === '"') {
        rawHashes = h;
        i += 2 + h;
        continue;
      }
    }

    if (isRust && ch === "b" && next === "'") {
      const charLen = matchRustCharLiteral(content, i + 1);
      if (charLen > 0) {
        i += 1 + charLen;
        continue;
      }
    }

    if (isRust && ch === "'") {
      const charLen = matchRustCharLiteral(content, i);
      if (charLen > 0) {
        i += charLen;
        continue;
      }
    }

    if (ch === '"') {
      inDouble = true;
      i += 1;
      continue;
    }
    if (!isRust && ch === "'") {
      inSingle = true;
      i += 1;
      continue;
    }
    if (!isRust && ch === "`") {
      inTemplate = true;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "/") {
      hitLines.push(line);
      while (i < content.length && content[i] !== "\n") i += 1;
      continue;
    }

    if (ch === "/" && next === "*") {
      hitLines.push(line);
      inBlockComment = true;
      i += 2;
      continue;
    }

    i += 1;
  }

  return hitLines;
}

const cwd = process.cwd();
const hits: string[] = [];

for (const root of ROOTS) {
  const fullRoot = join(cwd, root);
  try {
    if (!statSync(fullRoot).isDirectory()) continue;
  } catch {
    continue;
  }
  const isTools = root === "tools";
  for (const file of walk(fullRoot)) {
    const content = readFileSync(file, "utf8");
    const rel = relative(cwd, file);
    const ext = extname(file);
    if (ext !== ".rs" && !KEBAB_FILENAME.test(basename(file))) {
      hits.push(`${rel} [filename must be kebab-case]`);
    }
    const lines = content.split("\n");
    if (rel !== "tools/check-anti-slop.ts") {
      lines.forEach((line, idx) => {
        for (const rule of BANNED) {
          if (rule.skipTools && isTools) continue;
          if (rule.only && !rule.only.some((prefix) => rel.startsWith(prefix))) continue;
          if (rule.pattern.test(line)) {
            hits.push(`${rel}:${idx + 1} [${rule.label}]`);
          }
        }
      });
    }
    for (const commentLine of findCommentLines(content, extname(file) === ".rs")) {
      hits.push(`${rel}:${commentLine} [comment forbidden]`);
    }
  }
}

if (hits.length > 0) {
  console.error("Anti-slop check failed:");
  for (const hit of hits) {
    console.error(`  ${hit}`);
  }
  process.exit(1);
}

console.log("check-anti-slop: OK");
