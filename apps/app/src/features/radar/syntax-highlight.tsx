import type { ReactNode } from "react";

const KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "default",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "break",
  "continue",
  "type",
  "interface",
  "async",
  "await",
  "try",
  "catch",
  "finally",
  "throw",
  "new",
  "true",
  "false",
  "null",
  "undefined",
  "pub",
  "fn",
  "struct",
  "enum",
  "impl",
  "trait",
  "match",
  "use",
  "mod",
  "mut",
  "self",
  "Self",
  "Some",
  "None",
  "Ok",
  "Err",
  "def",
  "class",
  "package",
]);

const TOKEN_RE =
  /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function SyntaxLine({ text }: { text: string }): ReactNode {
  if (!text) return "\u00a0";
  const parts: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TOKEN_RE)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start));
    }

    let cls = "";
    if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith("`")
    ) {
      cls = "text-teal-700";
    } else if (/^\d/.test(token)) {
      cls = "text-amber-700";
    } else if (KEYWORDS.has(token)) {
      cls = "font-medium text-indigo-700";
    } else if (/^[A-Z][A-Za-z0-9_]*$/.test(token)) {
      cls = "text-sky-700";
    }

    parts.push(
      cls ? (
        <span key={start} className={cls}>
          {token}
        </span>
      ) : (
        token
      ),
    );
    lastIndex = start + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}
