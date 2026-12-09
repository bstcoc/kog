import { riskRampColor } from "@kog/ui/city";
import type { CSSProperties } from "react";
import { CITY } from "./city-model";

type Building = (typeof CITY.buildings)[number];

const COLUMNS = 56;
const ROWS = 10;
const CELL = 1.2;
const BLOCK = 1;
const CALM_SCORE = 30;

const BY_HEAT = [...CITY.buildings].sort((a, b) => b.color.g - a.color.g || a.height - b.height);
const TALLEST = Math.max(...CITY.buildings.map((building) => building.height));

function scoreOf(building: Building): number {
  return 6 + (BY_HEAT.indexOf(building) / (BY_HEAT.length - 1)) ** 1.4 * 83;
}

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const random = seeded(7);

const PICKED = Array.from({ length: COLUMNS }, (_, i) => BY_HEAT[Math.round((i * (BY_HEAT.length - 1)) / (COLUMNS - 1))])
  .filter((building) => building !== undefined)
  .map((building) => ({ building, score: scoreOf(building), key: random() }))
  .sort((a, b) => a.key - b.key);
const MIDDLE = (PICKED.length - 1) / 2;

function blocksFor(height: number, score: number): number {
  return Math.max(1, Math.min(ROWS, Math.round((0.55 * (score / 100) + 0.45 * Math.sqrt(height / TALLEST)) * ROWS)));
}

export function CitySkyline() {
  return (
    <svg
      viewBox={`0 0 ${PICKED.length * CELL} ${ROWS * CELL}`}
      preserveAspectRatio="xMidYMax slice"
      className="landing-skyline block h-56 w-full sm:h-auto"
      aria-hidden="true"
    >
      {PICKED.map(({ building, score }, column) => {
        const blocks = blocksFor(building.height, score);
        const calm = score < CALM_SCORE;
        const style = { "--d": `${Math.abs(column - MIDDLE) * 14}ms` } as CSSProperties;
        return (
          <g key={`${building.x}:${building.z}`} style={style}>
            {Array.from({ length: blocks }, (_, row) => (
              <rect
                key={row}
                x={column * CELL}
                y={(ROWS - 1 - row) * CELL + (CELL - BLOCK)}
                width={BLOCK}
                height={BLOCK}
                rx={0.2}
                className={building.inDiff && row === blocks - 1 ? "fill-primary" : calm ? "fill-foreground/10" : undefined}
                fill={calm ? undefined : riskRampColor(score).getStyle()}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
