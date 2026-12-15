---
status: accepted
---

# Single Rust binary with embedded Vite SPA and stdio MCP server

KOG ships as one compiled Rust binary (`kog`) that embeds the built frontend via `rust-embed`, serves it on `127.0.0.1:0` with no Node.js runtime or Docker container required, and exposes an MCP server over `stdio` (`kog mcp`) instead of a sprawling CLI surface. The embedded frontend is built with Vite + React 19 inside a Turborepo monorepo, deliberately excluding Next.js until a separate public website/docs app (`apps/web`) exists.

## Considered Options

- **Next.js for the embedded UI**: SSR, Server Components, and API routes require a Node.js server; using `output: 'export'` disables most of Next.js while keeping heavier bundles and slower builds than Vite.
- **Dockerised local service**: adds volume-mount friction, git permission issues, and startup overhead for a tool whose only inputs are the local filesystem and `.git`.
- **CLI-only agent interface (`--json` subcommands)**: forces agents to remember flags and shell out repeatedly, whereas MCP exposes typed, discoverable tools (`kog_diff_radar`, `kog_xray`, `kog_file_health`, `kog_review_notes`) directly in agent clients.

## Consequences

- End users run `kog` or connect `kog mcp` with no Node.js or Docker runtime and zero files written into the scanned repository. Git-derived signals (churn, Diff Scope, diffs) require the `git` executable; without it, KOG falls back to a reduced analysis (size, indentation, Test Pairing, Sensitive Zones) with no Diff Scope.
- Adding a public landing/docs site later is a clean addition of `apps/web` (Next.js) in the existing Turborepo workspace, sharing `packages/ui` with `apps/app` (Vite).

## Implementation Update

- The public landing and docs site shipped as `apps/landing`, built with Vite + React (not Next.js) and sharing `@kog/ui` with `apps/app`. Its content is static, so Next.js was not needed; this supersedes the `apps/web` (Next.js) plan above.
