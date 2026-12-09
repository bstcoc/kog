import { mix, progress } from "../lib/motion";

type Block = { x: number; y: number; kind: "solid" | "ghost" | "accent"; order: number };

const BLOCKS: Block[] = [
  { x: 2, y: 2, kind: "solid", order: 0 },
  { x: 2, y: 12, kind: "solid", order: 1 },
  { x: 2, y: 22, kind: "solid", order: 2 },
  { x: 12, y: 12, kind: "solid", order: 3 },
  { x: 22, y: 22, kind: "solid", order: 4 },
  { x: 12, y: 2, kind: "ghost", order: 5 },
  { x: 22, y: 12, kind: "ghost", order: 6 },
  { x: 12, y: 22, kind: "ghost", order: 6 },
  { x: 22, y: 2, kind: "accent", order: 8 },
];

const FILL: Record<Block["kind"], string> = {
  solid: "fill-foreground",
  ghost: "fill-foreground opacity-[0.16]",
  accent: "fill-primary",
};

type KogMarkProps = {
  frame: number;
  start?: number;
  size: number;
};

export function KogMark({ frame, start = 0, size }: KogMarkProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" className="overflow-visible">
      {BLOCKS.map((block) => {
        const t = progress(frame, start + block.order * 4, 34);
        const lift = block.kind === "accent" ? mix(-10, 0, t) : 0;
        return (
          <g
            key={`${block.x}-${block.y}`}
            style={{
              opacity: t,
              transform: `translateY(${lift}px) scale(${mix(0.4, 1, t)})`,
              transformOrigin: `${block.x + 4}px ${block.y + 4}px`,
            }}
          >
            <rect x={block.x} y={block.y} width="8" height="8" rx="2" className={FILL[block.kind]} />
          </g>
        );
      })}
    </svg>
  );
}
