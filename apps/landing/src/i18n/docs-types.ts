import type { DocsGroupId } from "../docs/docs-data";
import type { DocsSlug } from "../lib/router";

export type DocsSectionCopy = {
  id: string;
  heading: string;
  body: string;
  note?: string;
};

export type DocsMessages = {
  navLabel: string;
  onThisPage: string;
  previous: string;
  next: string;
  copySnippet: string;
  groups: Record<DocsGroupId, string>;
  titles: Record<DocsSlug, string>;
  leads: Record<DocsSlug, string>;
  columns: {
    command: string;
    behavior: string;
    defaults: string;
    visual: string;
    meaning: string;
    signal: string;
    maxPoints: string;
    thresholds: string;
    tier: string;
    range: string;
    tool: string;
    parameters: string;
    purpose: string;
    key: string;
    type: string;
    defaultVal: string;
    description: string;
  };
  cliDescriptions: string[];
  shortcutDescriptions: string[];
  xrayDescriptions: string[];
  mcpToolDescriptions: string[];
  configDescriptions: string[];
  pages: Record<DocsSlug, DocsSectionCopy[]>;
};
