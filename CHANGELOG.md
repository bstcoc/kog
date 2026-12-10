# Changelog

All notable changes to KOG are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.3] - 2026-12-10

### Added

- `@kog/ui` shadcn/ui primitives (`Alert`, `Badge`, `Card`, `Dialog`, `Separator`, `Table`, and `Button` `asChild` via Radix) plus anti-slop enforcement against CSS shadows, `hairline`, and non-token radii.

### Changed

- Removed all CSS `box-shadow` and `hairline` tokens across `packages/ui`, `apps/app`, `apps/landing`, and `apps/promo`.
- Migrated UI controls, dialogs, cards, badges, tables, and separators onto `@kog/ui` with unified `border-border` and `rounded-sm` / `rounded-md` / `rounded-lg` tokens.

## [0.2.2] - 2026-12-09

### Added

- Clickable `Restart KOG` button with automatic server restart (`POST /api/update/restart`, `exec` on the same port, automatic tab reload).
- Atomic monorepo versioning script (`bun run release:bump`), version sync check (`bun run release:check`), and `CHANGELOG.md` integration in GitHub Releases.

### Changed

- Updated the post-update status indicator to a solid blue checkmark.

## [0.2.1] - 2026-12-09

### Added

- `install.sh` one-line installer snippet on the landing page and `/docs`.

### Changed

- Simplified Codebase X-Ray to `City` and `Hotspots` views only.
- Applied concentric border radii across nested UI surfaces.

## [0.2.0] - 2026-12-09

### Added

- Cross-platform binary release pipeline (`.github/workflows/release.yml`), `install.sh`, `kog update`, and in-app update button.
- Support for nested Git repositories.
- Snapshot cache and parallelized repository scanning.

[Unreleased]: https://github.com/bstcoc/kog/compare/v0.2.3...HEAD
[0.2.3]: https://github.com/bstcoc/kog/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/bstcoc/kog/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/bstcoc/kog/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/bstcoc/kog/releases/tag/v0.2.0
