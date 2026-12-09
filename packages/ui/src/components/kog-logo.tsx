import { KogLogoBlock } from "./kog-logo-block";

type KogLogoProps = {
  className?: string;
};

const SOLID_BLOCKS = [
  [2, 2],
  [2, 12],
  [2, 22],
  [12, 12],
  [22, 22],
] as const;

const GHOST_BLOCKS = [
  [12, 2],
  [22, 12],
  [12, 22],
] as const;

export function KogLogo({ className = "h-5 w-5" }: KogLogoProps) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      {SOLID_BLOCKS.map(([x, y]) => (
        <KogLogoBlock key={`${x}-${y}`} x={x} y={y} />
      ))}
      <g opacity="0.16">
        {GHOST_BLOCKS.map(([x, y]) => (
          <KogLogoBlock key={`${x}-${y}`} x={x} y={y} />
        ))}
      </g>
      <KogLogoBlock x={22} y={2} className="fill-primary" />
    </svg>
  );
}
