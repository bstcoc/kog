# KOG — Agent Contract

## Context Pointers

- **Domain vocabulary** ([`GLOSSARY.md`](GLOSSARY.md)): read before naming types, UI copy, or MCP tools.
- **Architecture & API contract** ([`docs/design/v2-design.md`](docs/design/v2-design.md)): read before adding modules, endpoints, or Risk Signals.
- **Roadmap** ([`ROADMAP.md`](ROADMAP.md)): read when scoping a phase or marking deliverables done.

## Conventions

- **Small, decomposed modules**: keep every source file ≤ 300 lines; split by responsibility early. Place reusable UI primitives in `packages/ui` (`shadcn/ui` + Tailwind CSS v4, light mode) and compose feature screens in `apps/app/src/features/` from focused sub-components.
- **One component per file, reuse before writing**: every React component lives in its own file (`react/no-multi-comp`); functions stay ≤ 150 lines in `.tsx` and ≤ 250 in `.ts` (`max-lines-per-function`). Before writing UI, search `packages/ui` and the feature folders for an existing component, hook, or helper; a pattern used twice becomes a shared one (`tools/check-duplication.ts` fails on copied blocks).
- **Design tokens only**: zero CSS box-shadows (`shadow-*` / `drop-shadow-*` forbidden), unified `border-border` borders, and unified `rounded-sm` / `rounded-md` / `rounded-lg` radii (`rounded-full` strictly for circles, dots, progress bars, and pills). No hard-coded hex/rgb colors or arbitrary opacities in apps; use `@kog/ui` tokens and primitives (`Alert`, `Badge`, `Button`, `Card`, `Dialog`, `FloatingPanel`, `Input`, `SearchInput`, `SegmentedControl`, `Select`, `Separator`, `Table`, `Tooltip`, `bg-risk-ramp`, `RISK_RAMP`, `CITY_LIGHTING`). Add a missing token to `packages/ui` instead of inlining a value.
- **Inter only**: every surface uses `Inter Variable` (`@fontsource-variable/inter`), code and paths included; never use a monospace font or `font-mono`.
- **No native UI controls**: never render browser-native widgets (`<select>`, `<dialog>`, `<details>`, checkbox/radio/range/date inputs, `title` tooltips). Use the `packages/ui` primitives (Radix-based `shadcn/ui`) so every control matches the design system.
- **Self-explanatory code, zero comments**: express intent through naming, types, and `clap` attributes (`#[arg(help = "...")]`). Source comments (`//`, `///`, `//!`, `/* */`) are forbidden in `apps/`, `packages/`, `crates/`, `tools/`, and `tests/`.
- **Strict `kebab-case` filenames**: name all files in `apps/`, `packages/`, `tools/`, and `tests/` in `kebab-case` (`radar-view.tsx`, `use-kog-data.ts`). Keep `snake_case` in `crates/` for `rustc`.
- **Strict typing, zero dead code**: write explicit types and keep every export/dependency live without lint or type suppressions (`check-anti-slop`, `oxlint`, `tsgo`, `knip`).

## Done Gate

Every change is done only when all applicable checks are green before committing:

```bash
bun run check && bun run build && bun run test
cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
cargo build --bin kog && bun run test:e2e   # required for UI, API, or CLI changes
```

## Pull Request & Review Workflow

- **Protected `main`**: never push directly to `main`; work on a focused branch and open a PR once the Done Gate passes.
- **Mandatory review before merge**: every PR must be reviewed against `AGENTS.md`, `GLOSSARY.md`, `docs/design/v2-design.md`, correctness, security, and accessibility before merging.
- **Post findings on GitHub**: leave a direct, severity-tagged review comment on the PR (`high` / `medium` / `low`, citing exact `path:line` and concrete fixes) whenever issues exist, and resolve them before merging.
- **Wait for required CI**: merge only after all required status checks pass on the latest head SHA, then fast-forward local `main`.

## Releases & Versioning

- **Atomic bump**: run `bun run release:bump <patch|minor|major|X.Y.Z>` to update `Cargo.toml`, `Cargo.lock`, all workspace `package.json`, `bun.lock`, `apps/landing/index.html`, and promote `CHANGELOG.md` (`bun run release:check` enforces sync in `bun run check`).
- **Publish tag**: after merging the release PR to `main`, push `git tag vX.Y.Z && git push origin vX.Y.Z` to trigger `.github/workflows/release.yml` (which extracts release notes from `CHANGELOG.md`).
