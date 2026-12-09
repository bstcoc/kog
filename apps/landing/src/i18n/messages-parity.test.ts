import { describe, expect, test } from "bun:test";
import {
  CLI_COMMANDS,
  KOG_TOML_SCHEMA,
  MCP_TOOLS_SPEC,
  RADAR_SHORTCUTS,
  XRAY_MAPPING,
} from "../docs/docs-data";
import { CHANGED_FILES, MCP_TOOLS } from "../lib/landing-data";
import { DOCS_SLUGS } from "../lib/router";
import { docsEn } from "./docs-en";
import { en } from "./messages-en";
import { DOCS_MESSAGES } from "./use-docs-messages";
import { LANDING_MESSAGES } from "./use-landing-messages";

describe("landing message catalogs", () => {
  for (const [locale, messages] of Object.entries(LANDING_MESSAGES)) {
    test(`${locale} lists match the data they label`, () => {
      expect(messages.radar.reasons).toHaveLength(CHANGED_FILES.length);
      expect(messages.agents.toolPurposes).toHaveLength(MCP_TOOLS.length);
      expect(messages.xray.signals.map((signal) => signal.name)).toEqual(en.xray.signals.map((signal) => signal.name));
      expect(messages.legalPages.legal.sections).toHaveLength(en.legalPages.legal.sections.length);
      expect(messages.legalPages.privacy.sections).toHaveLength(en.legalPages.privacy.sections.length);
      expect(messages.legalPages.security.sections).toHaveLength(en.legalPages.security.sections.length);
    });
  }
});

describe("docs message catalogs", () => {
  for (const [locale, docs] of Object.entries(DOCS_MESSAGES)) {
    test(`${locale} docs sections and tables match canonical schemas`, () => {
      expect(docs.cliDescriptions).toHaveLength(CLI_COMMANDS.length);
      expect(docs.shortcutDescriptions).toHaveLength(RADAR_SHORTCUTS.length);
      expect(docs.xrayDescriptions).toHaveLength(XRAY_MAPPING.length);
      expect(docs.mcpToolDescriptions).toHaveLength(MCP_TOOLS_SPEC.length);
      expect(docs.configDescriptions).toHaveLength(KOG_TOML_SCHEMA.length);

      for (const slug of DOCS_SLUGS) {
        expect(docs.titles[slug].length).toBeGreaterThan(0);
        expect(docs.leads[slug].length).toBeGreaterThan(0);
        expect(docs.pages[slug].map((section) => section.id)).toEqual(docsEn.pages[slug].map((section) => section.id));
      }
    });
  }
});
