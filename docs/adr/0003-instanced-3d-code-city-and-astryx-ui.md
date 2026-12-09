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

- A single `InstancedMesh` draw call keeps 5,000+ file buildings smooth at 60 fps while keeping the rendering module under our 300-line file cap.
- Because 3D views can be less precise for text scanning, X-Ray always pairs the Code City with a keyboard-navigable ranked Hotspots list and `Cmd+K` search.
