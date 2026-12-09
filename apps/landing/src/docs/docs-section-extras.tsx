import { Kbd, RiskBadge } from "@kog/ui";
import { CodeBlock } from "../components/code-block";
import { useDocsMessages } from "../i18n/use-docs-messages";
import { BUILD_FROM_SOURCE_STEPS, INSTALL_STEPS } from "../lib/landing-data";
import type { DocsSlug } from "../lib/router";
import {
  CLI_COMMANDS,
  DEFAULT_SENSITIVE_ZONES,
  KOG_TOML_LINES,
  KOG_TOML_SCHEMA,
  MCP_CONFIG_LINES,
  MCP_TOOLS_SPEC,
  RADAR_SHORTCUTS,
  RISK_TIERS,
  SIGNAL_WEIGHTS,
  XRAY_MAPPING,
} from "./docs-data";
import { DocsTable } from "./docs-table";

type DocsSectionExtrasProps = {
  slug: DocsSlug;
  sectionId: string;
};

export function DocsSectionExtras({ slug, sectionId }: DocsSectionExtrasProps) {
  const docs = useDocsMessages();
  const c = docs.columns;

  if (slug === "quick-start" && sectionId === "install") {
    return (
      <div className="flex flex-col gap-3">
        <CodeBlock lines={INSTALL_STEPS} label={docs.copySnippet} />
        <CodeBlock lines={["kog"]} label={docs.copySnippet} />
      </div>
    );
  }

  if (slug === "quick-start" && sectionId === "build-from-source") {
    return <CodeBlock lines={BUILD_FROM_SOURCE_STEPS} label={docs.copySnippet} />;
  }

  if (slug === "quick-start" && sectionId === "cli") {
    return (
      <DocsTable
        headers={[c.command, c.defaults, c.behavior]}
        rows={CLI_COMMANDS.map((item, idx) => [
          <span key={item.command} className="whitespace-nowrap font-semibold">
            {item.command}
          </span>,
          item.defaultVal,
          docs.cliDescriptions[idx],
        ])}
      />
    );
  }

  if (slug === "review-radar" && sectionId === "shortcuts") {
    return (
      <div className="divide-y divide-border rounded-xl border border-border bg-card">
        {RADAR_SHORTCUTS.map((shortcut, idx) => (
          <div key={shortcut.id} className="flex items-center gap-4 px-4 py-3 text-[13.5px]">
            <div className="flex w-14 shrink-0 items-center gap-1">
              {shortcut.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </div>
            <span className="text-muted-foreground">{docs.shortcutDescriptions[idx]}</span>
          </div>
        ))}
      </div>
    );
  }

  if (slug === "codebase-xray" && sectionId === "code-city") {
    return (
      <DocsTable
        headers={[c.visual, c.meaning, c.description]}
        rows={XRAY_MAPPING.map((item, idx) => [item.visual, item.metric, docs.xrayDescriptions[idx]])}
      />
    );
  }

  if (slug === "risk-signals" && sectionId === "signals") {
    return (
      <DocsTable
        headers={[c.signal, c.maxPoints, c.thresholds]}
        rows={SIGNAL_WEIGHTS.map((sig) => [sig.name, sig.max, sig.thresholds])}
      />
    );
  }

  if (slug === "risk-signals" && sectionId === "tiers") {
    return (
      <DocsTable
        headers={[c.tier, c.range]}
        rows={RISK_TIERS.map((row) => [
          <RiskBadge key={row.tier} tier={row.tier} score={row.sampleScore} />,
          <span key={`${row.tier}-range`} className="font-medium text-foreground">
            {row.range}
          </span>,
        ])}
      />
    );
  }

  if (slug === "risk-signals" && sectionId === "sensitive-defaults") {
    return (
      <div className="flex flex-wrap gap-2">
        {DEFAULT_SENSITIVE_ZONES.map((pattern) => (
          <span
            key={pattern}
            className="rounded-md border border-border bg-card px-2.5 py-1 text-[13px] font-medium text-foreground"
          >
            {pattern}
          </span>
        ))}
      </div>
    );
  }

  if (slug === "mcp-server" && sectionId === "setup") {
    return <CodeBlock lines={MCP_CONFIG_LINES} label={docs.copySnippet} prompt={false} />;
  }

  if (slug === "mcp-server" && sectionId === "tools") {
    return (
      <DocsTable
        headers={[c.tool, c.parameters, c.purpose]}
        rows={MCP_TOOLS_SPEC.map((tool, idx) => [
          <span key={tool.name} className="whitespace-nowrap font-semibold">
            {tool.name}
          </span>,
          tool.params,
          docs.mcpToolDescriptions[idx],
        ])}
      />
    );
  }

  if (slug === "configuration" && sectionId === "file") {
    return <CodeBlock lines={KOG_TOML_LINES} label={docs.copySnippet} prompt={false} />;
  }

  if (slug === "configuration" && sectionId === "schema") {
    return (
      <DocsTable
        headers={[c.key, c.type, c.defaultVal, c.description]}
        rows={KOG_TOML_SCHEMA.map((item, idx) => [
          <span key={item.key} className="whitespace-nowrap font-semibold">
            {item.key}
          </span>,
          item.type,
          item.defaultVal,
          docs.configDescriptions[idx],
        ])}
      />
    );
  }

  return null;
}
