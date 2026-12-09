export const SITE_ORIGIN = "https://kog-nu.vercel.app";

export const DOCS_SLUGS = [
  "quick-start",
  "review-radar",
  "codebase-xray",
  "risk-signals",
  "mcp-server",
  "configuration",
] as const;

export type DocsSlug = (typeof DOCS_SLUGS)[number];

export type LegalPageKind = "legal" | "privacy" | "security";

export type AppRoute =
  | { kind: "home" }
  | { kind: "docs"; slug: DocsSlug }
  | { kind: "legal"; page: LegalPageKind };

function isDocsSlug(value: string): value is DocsSlug {
  return (DOCS_SLUGS as readonly string[]).includes(value);
}

export function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (normalized === "/") {
    return { kind: "home" };
  }
  if (normalized === "/docs") {
    return { kind: "docs", slug: "quick-start" };
  }
  if (normalized.startsWith("/docs/")) {
    const slug = normalized.slice("/docs/".length);
    return { kind: "docs", slug: isDocsSlug(slug) ? slug : "quick-start" };
  }
  if (normalized === "/legal" || normalized === "/privacy" || normalized === "/security") {
    return { kind: "legal", page: normalized.slice(1) as LegalPageKind };
  }
  return { kind: "home" };
}

export function docsHref(slug: DocsSlug): string {
  return slug === "quick-start" ? "/docs" : `/docs/${slug}`;
}

export function canonicalPath(route: AppRoute): string {
  if (route.kind === "home") {
    return "/";
  }
  if (route.kind === "docs") {
    return docsHref(route.slug);
  }
  return `/${route.page}`;
}
