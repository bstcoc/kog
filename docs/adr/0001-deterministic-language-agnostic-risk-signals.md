---
status: accepted
---

# Deterministic, language-agnostic risk signals over AST import graphs

KOG v0 parsed TypeScript with `tree-sitter` and maintained ~2,000 lines of custom `tsconfig` and workspace resolution to draw a file/import graph, yet still supported only one language and did not answer the daily question of what is risky to review. In v2, we replace AST import resolution with five deterministic, language-agnostic Risk Signals (90-day git churn, LOC + indentation depth, diff magnitude, heuristic Test Pairing, and Sensitive Zones).

## Considered Options

- **Keep AST import graphs (`oxc` for TS/JS or `tree-sitter` multi-language)**: accurate internal edges for one language, or heavy per-language resolvers that bloat the codebase and still miss dynamic dispatch and non-code files.
- **LLM-scored diff risk**: flexible semantic analysis, but slow, non-deterministic, requires API keys, and breaks KOG's local-first, auditable contract.
- **Deterministic git + filesystem signals (chosen)**: zero language lock-in, works on any repository immediately, produces transparent human-readable reasons, and cuts the Rust core to a fraction of v0's size.

## Consequences

- KOG v2 works out of the box on TypeScript, Rust, Go, Python, Swift, and mixed monorepos without per-language extractors.
- v2 intentionally does not compute import-level transitive blast radius; if dependency-edge analysis is ever reintroduced, it will be an optional additive signal rather than the core requirement.
- Known limits of the current implementation: the churn window is configurable (`scan.churn_days`), but generated reasons still read "in 90d"; Test Pairing is filename-based only (sibling candidates first, then any test file in the repository with a matching stem), so it can miss tests that use other naming and can pair same-named sources in different directories with one test.
