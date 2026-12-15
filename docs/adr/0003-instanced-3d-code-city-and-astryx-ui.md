---
status: accepted
---

# Instanced 3D Code City for X-Ray and shadcn/ui for UI primitives

For Codebase X-Ray, we render the repository as an interactive 3D Code City using `Three.js` `InstancedMesh` (footprint = LOC, height = 90-day git churn, colour/glow = Risk Score and active diff) paired with a sortable table, rather than a flat 2D treemap or a ForceAtlas2 node-link graph. For the surrounding application UI (`packages/ui`), we build on `shadcn/ui` (Radix) + Tailwind CSS v4 with custom light-mode design tokens.

## Considered Options

- **ForceAtlas2 / Sigma.js node-link graph**: visually noisy on large repositories ("hairball" effect) and requires edges that v2's language-agnostic engine deliberately does not build.
- **Flat 2D SVG treemap**: can only encode two visual dimensions cleanly (area + colour) and feels dated compared to a spatial 3D overview.
- **Third-party design-system libraries (e.g. `meta/astryx`)**: add external coupling; `shadcn/ui` (Radix) + Tailwind CSS v4 gives accessible, owned primitives styled directly with `@kog/ui` tokens.

## Consequences

- Instanced rendering targets smooth 60 fps on 5,000+ file buildings while keeping the rendering module under our 300-line file cap.
- Because 3D views can be less precise for text scanning, X-Ray always pairs the Code City with a keyboard-navigable ranked Hotspots list and `Cmd+K` search.

## Implementation Status

- The Hotspots view is a fixed, risk-ranked list (top 30 files with Risk Score `>= 30`, or churn `>= 2` and LOC `>= 120`), not an interactively sortable table.
- The city uses separate `InstancedMesh` instances for district pads, buildings, and changed-file roof highlights rather than a single draw call.
- Encoding as built: footprint is square-root scaled from LOC and clamped; height combines logarithmic churn with a Risk Score term (capped); colour interpolates the continuous Risk Score along the risk ramp.
- 60 fps is a design target, not a measured guarantee.
