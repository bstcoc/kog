import { CopyButton } from "./copy-button";

type CodeBlockProps = {
  lines: string[];
  label: string;
  prompt?: boolean;
};

export function CodeBlock({ lines, label, prompt = true }: CodeBlockProps) {
  return (
    <div className="flex min-w-0 items-start gap-2 rounded-lg bg-foreground py-3 pr-2 pl-4 text-[13.5px] leading-6 text-background">
      <div className="min-w-0 flex-1">
        {lines.map((line, index) => (
          <div key={`${index}-${line}`} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {prompt && <span className="mr-2 text-background/40 select-none">$</span>}
            {line}
          </div>
        ))}
      </div>
      <CopyButton text={lines.join("\n")} label={label} tone="dark" />
    </div>
  );
}
