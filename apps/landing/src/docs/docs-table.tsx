import { Table } from "@kog/ui";
import type { ReactNode } from "react";

type DocsTableProps = {
  headers: string[];
  rows: ReactNode[][];
};

export function DocsTable({ headers, rows }: DocsTableProps) {
  return (
    <Table containerClassName="bg-background" className="text-[13.5px]">
      <thead>
        <tr className="border-b border-border">
          {headers.map((header) => (
            <th key={header} className="px-4 py-2.5 text-[12.5px] font-medium text-muted-foreground">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.map((cells, rowIndex) => (
          <tr key={rowIndex} className="align-top">
            {cells.map((cell, cellIndex) => (
              <td
                key={cellIndex}
                className={`px-4 py-3 leading-6 ${cellIndex === 0 ? "font-medium text-foreground" : "text-muted-foreground"}`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
