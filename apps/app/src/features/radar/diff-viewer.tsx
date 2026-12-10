import { Button } from "@kog/ui";
import { MessageSquarePlus } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { SyntaxLine } from "./syntax-highlight";

type DiffLineKind = "hunk" | "add" | "del" | "context";

type ParsedDiffLine = {
  kind: DiffLineKind;
  oldLine: number | null;
  newLine: number | null;
  text: string;
};

type DiffViewerProps = {
  rows: ParsedDiffLine[];
  loading: boolean;
  onSelectLineForNote: (line: number) => void;
  renderAfterLine: (line: number) => ReactNode;
};

export function parseUnifiedDiff(diff: string): ParsedDiffLine[] {
  if (!diff.trim()) return [];
  const rows: ParsedDiffLine[] = [];
  let oldCursor = 0;
  let newCursor = 0;

  for (const raw of diff.split("\n")) {
    if (
      raw.startsWith("diff --git") ||
      raw.startsWith("index ") ||
      raw.startsWith("--- ") ||
      raw.startsWith("+++ ") ||
      /^(new|deleted) file mode|^(old|new) mode|^similarity index|^rename (from|to)|^Binary files|^\\ No newline/.test(
        raw,
      )
    ) {
      continue;
    }
    if (raw.startsWith("@@")) {
      const match = /@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
      if (match) {
        oldCursor = Number(match[1]);
        newCursor = Number(match[2]);
      }
      rows.push({ kind: "hunk", oldLine: null, newLine: null, text: raw });
    } else if (raw.startsWith("+")) {
      rows.push({
        kind: "add",
        oldLine: null,
        newLine: newCursor,
        text: raw.slice(1),
      });
      newCursor += 1;
    } else if (raw.startsWith("-")) {
      rows.push({
        kind: "del",
        oldLine: oldCursor,
        newLine: null,
        text: raw.slice(1),
      });
      oldCursor += 1;
    } else if (raw.length > 0) {
      rows.push({
        kind: "context",
        oldLine: oldCursor,
        newLine: newCursor,
        text: raw.startsWith(" ") ? raw.slice(1) : raw,
      });
      oldCursor += 1;
      newCursor += 1;
    }
  }
  return rows;
}

export function DiffViewer({
  rows,
  loading,
  onSelectLineForNote,
  renderAfterLine,
}: DiffViewerProps) {
  if (loading) {
    return (
      <div className="p-6 text-[13px] text-muted-foreground">
        Loading diff...
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="p-6 text-[13px] text-muted-foreground">
        No diff hunks for this file in the current Diff Scope.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-card text-[12.5px] leading-[22px]">
      <table className="w-full border-collapse">
        <tbody>
          {rows.map((row, idx) => {
            if (row.kind === "hunk") {
              return (
                <tr
                  key={idx}
                  className="border-y border-border bg-muted/60 text-muted-foreground"
                >
                  <td colSpan={4} className="px-4 py-1 text-xs">
                    {row.text}
                  </td>
                </tr>
              );
            }

            const rowBg =
              row.kind === "add"
                ? "bg-diff-add"
                : row.kind === "del"
                  ? "bg-diff-del"
                  : "";
            const sign =
              row.kind === "add" ? "+" : row.kind === "del" ? "-" : " ";

            return (
              <Fragment key={idx}>
                <tr className={`group ${rowBg}`}>
                  <td className="w-11 select-none px-2.5 text-right text-xs text-muted-foreground/70 tabular-nums">
                    {row.oldLine ?? ""}
                  </td>
                  <td className="w-11 select-none border-r border-border px-2.5 text-right text-xs text-muted-foreground/70 tabular-nums">
                    {row.newLine ?? ""}
                  </td>
                  <td className="w-9 select-none text-center">
                    {row.newLine !== null && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          onSelectLineForNote(row.newLine as number)
                        }
                        aria-label={`Add Review Note on line ${row.newLine}`}
                        className="h-6 w-6 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-transparent hover:text-primary"
                      >
                        <MessageSquarePlus className="inline h-3.5 w-3.5" />
                      </Button>
                    )}
                  </td>
                  <td className="whitespace-pre pr-6 pl-1 text-foreground">
                    <span className="mr-2.5 select-none text-muted-foreground">
                      {sign}
                    </span>
                    <SyntaxLine text={row.text} />
                  </td>
                </tr>
                {row.newLine !== null && renderAfterLine(row.newLine)}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
