import { describe, expect, test } from "bun:test";
import { canonicalPath, DOCS_SLUGS, docsHref, parseRoute } from "./router";

describe("landing SPA router", () => {
  test("parses home, docs, and legal routes", () => {
    expect(parseRoute("/")).toEqual({ kind: "home" });
    expect(parseRoute("/docs")).toEqual({ kind: "docs", slug: "quick-start" });
    expect(parseRoute("/docs/")).toEqual({ kind: "docs", slug: "quick-start" });
    expect(parseRoute("/legal")).toEqual({ kind: "legal", page: "legal" });
    expect(parseRoute("/privacy")).toEqual({ kind: "legal", page: "privacy" });
    expect(parseRoute("/security")).toEqual({ kind: "legal", page: "security" });
  });

  test("parses every known docs slug and falls back for unknown paths", () => {
    for (const slug of DOCS_SLUGS) {
      expect(parseRoute(`/docs/${slug}`)).toEqual({ kind: "docs", slug });
    }
    expect(parseRoute("/docs/unknown-slug")).toEqual({ kind: "docs", slug: "quick-start" });
    expect(parseRoute("/does-not-exist")).toEqual({ kind: "home" });
  });

  test("builds canonical docs hrefs and route paths", () => {
    expect(docsHref("quick-start")).toBe("/docs");
    expect(docsHref("mcp-server")).toBe("/docs/mcp-server");
    expect(canonicalPath(parseRoute("/does-not-exist"))).toBe("/");
    expect(canonicalPath(parseRoute("/docs/quick-start"))).toBe("/docs");
    expect(canonicalPath(parseRoute("/docs/unknown-slug"))).toBe("/docs");
    expect(canonicalPath(parseRoute("/docs/risk-signals/"))).toBe("/docs/risk-signals");
    expect(canonicalPath(parseRoute("/security/"))).toBe("/security");
  });
});
