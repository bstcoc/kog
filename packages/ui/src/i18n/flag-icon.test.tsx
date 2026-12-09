import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FlagIcon } from "./flag-icon";
import { LanguageSwitcher } from "./language-switcher";
import { SUPPORTED_LOCALES } from "./locales";

const REGIONAL_INDICATOR = /[\u{1F1E6}-\u{1F1FF}]/u;

describe("FlagIcon", () => {
  for (const { code } of SUPPORTED_LOCALES) {
    test(`renders ${code} as a decorative inline SVG, never an emoji`, () => {
      const markup = renderToStaticMarkup(<FlagIcon locale={code} />);
      expect(markup.startsWith("<svg")).toBe(true);
      expect(markup).toContain('aria-hidden="true"');
      expect(markup).toContain(`data-flag="${code}"`);
      expect(markup).toMatch(/<(rect|circle) /);
      expect(markup).not.toMatch(REGIONAL_INDICATOR);
    });
  }
});

describe("LanguageSwitcher", () => {
  test("renders a labelled Radix combobox button", () => {
    const markup = renderToStaticMarkup(<LanguageSwitcher ariaLabel="Language" />);
    expect(markup).toMatch(/^<button type="button" role="combobox"/);
    expect(markup).toContain('aria-label="Language"');
    expect(markup).not.toMatch(REGIONAL_INDICATOR);
  });
});
