import { describe, expect, test } from "bun:test";
import { CHANGED_FILES, MCP_TOOLS } from "../lib/landing-data";
import { en } from "./messages-en";
import { LANDING_MESSAGES } from "./use-landing-messages";

describe("landing message catalogs", () => {
  for (const [locale, messages] of Object.entries(LANDING_MESSAGES)) {
    test(`${locale} lists match the data they label`, () => {
      expect(messages.radar.reasons).toHaveLength(CHANGED_FILES.length);
      expect(messages.agents.toolPurposes).toHaveLength(MCP_TOOLS.length);
      expect(messages.xray.signals.map((signal) => signal.name)).toEqual(en.xray.signals.map((signal) => signal.name));
    });
  }
});
