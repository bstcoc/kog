import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MCP_TOOLS } from "./landing-data";

const landingRoot = resolve(import.meta.dir, "../..");
const repoRoot = resolve(landingRoot, "../..");

describe("landing SEO, GEO, and llms.txt assets", () => {
  test("llms.txt covers core KOG facts, Risk Signals, MCP tools, CLI, .kog.toml, and canonical links", () => {
    const llms = readFileSync(resolve(landingRoot, "public/llms.txt"), "utf8");
    expect(llms).toContain("# KOG");
    expect(llms).toContain("Review Radar");
    expect(llms).toContain("Codebase X-Ray");
    expect(llms).toContain("3D Code City");
    expect(llms).toContain(".kog.toml");
    expect(llms).toContain("https://kog-nu.vercel.app/docs");
    expect(llms).toContain("https://github.com/bstcoc/kog");
    expect(llms).toContain("docs/design/v2-design.md");
    expect(llms).toContain("GLOSSARY.md");
    expect(llms).toContain("docs/adr");

    for (const signal of [
      "Git Churn",
      "Size & Indentation",
      "Diff Magnitude",
      "Test Pairing",
      "Sensitive Zones",
    ]) {
      expect(llms).toContain(signal);
    }

    for (const tool of MCP_TOOLS) {
      expect(llms).toContain(tool);
    }
  });

  test("robots.txt and sitemap.xml expose landing and llms.txt to search and AI crawlers", () => {
    const robots = readFileSync(resolve(landingRoot, "public/robots.txt"), "utf8");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("User-agent: GPTBot");
    expect(robots).toContain("User-agent: ClaudeBot");
    expect(robots).toContain("User-agent: PerplexityBot");
    expect(robots).toContain("Sitemap: https://kog-nu.vercel.app/sitemap.xml");
    expect(robots).toContain("llms.txt");

    const sitemap = readFileSync(resolve(landingRoot, "public/sitemap.xml"), "utf8");
    expect(sitemap).toContain("<loc>https://kog-nu.vercel.app/</loc>");
    expect(sitemap).toContain("<loc>https://kog-nu.vercel.app/docs</loc>");
    expect(sitemap).toContain("<loc>https://kog-nu.vercel.app/legal</loc>");
    expect(sitemap).toContain("<loc>https://kog-nu.vercel.app/privacy</loc>");
    expect(sitemap).toContain("<loc>https://kog-nu.vercel.app/security</loc>");
    expect(sitemap).toContain("<loc>https://kog-nu.vercel.app/llms.txt</loc>");
    expect(existsSync(resolve(landingRoot, "public/og-image.png"))).toBe(true);
  });

  test("index.html includes canonical, OG, Twitter, llms.txt alternate link, and valid JSON-LD", () => {
    const html = readFileSync(resolve(landingRoot, "index.html"), "utf8");
    expect(html).toContain('rel="canonical"');
    expect(html).toContain('name="robots"');
    expect(html).toContain('property="og:type"');
    expect(html).toContain('property="og:title"');
    expect(html).toContain('property="og:description"');
    expect(html).toContain('property="og:image"');
    expect(html).toContain('name="twitter:card"');
    expect(html).toContain('rel="alternate" type="text/plain" href="/llms.txt"');

    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(match).not.toBeNull();
    const parsed = JSON.parse(match?.[1] ?? "{}") as {
      "@graph"?: { "@type"?: string | string[]; license?: string | string[] }[];
    };
    const types = (parsed["@graph"] ?? []).flatMap((node) =>
      Array.isArray(node["@type"]) ? node["@type"] : node["@type"] ? [node["@type"]] : [],
    );
    expect(types).toContain("WebSite");
    expect(types).toContain("SoftwareApplication");
    expect(types).toContain("SoftwareSourceCode");
    expect(types).toContain("FAQPage");
    const softwareNode = (parsed["@graph"] ?? []).find(
      (node) => Array.isArray(node["@type"]) && node["@type"].includes("SoftwareApplication"),
    );
    expect(softwareNode?.license).toEqual([
      "https://opensource.org/licenses/MIT",
      "https://www.apache.org/licenses/LICENSE-2.0",
    ]);
  });

  test("vercel.json serves /llms.txt and /llm.txt as text/plain without SPA interception", () => {
    const vercel = JSON.parse(readFileSync(resolve(repoRoot, "vercel.json"), "utf8")) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
      rewrites: { source: string; destination: string }[];
    };

    const aliasRewrite = vercel.rewrites.find((r) => r.source === "/llm.txt");
    expect(aliasRewrite?.destination).toBe("/llms.txt");

    const spaRewrite = vercel.rewrites.find((r) => r.destination === "/index.html");
    expect(spaRewrite).toBeDefined();
    const spaRegex = new RegExp(`^${spaRewrite?.source}$`);
    expect(spaRegex.test("/llms.txt")).toBe(false);
    expect(spaRegex.test("/llm.txt")).toBe(false);
    expect(spaRegex.test("/robots.txt")).toBe(false);
    expect(spaRegex.test("/sitemap.xml")).toBe(false);
    expect(spaRegex.test("/some-spa-route")).toBe(true);

    const llmsHeader = vercel.headers.find((h) => h.source.includes("llms"));
    expect(llmsHeader?.headers.some((h) => h.key === "Content-Type" && h.value === "text/plain; charset=utf-8")).toBe(
      true,
    );
  });
});
