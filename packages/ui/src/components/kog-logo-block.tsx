type KogLogoBlockProps = { x: number; y: number; className?: string };

export function KogLogoBlock({ x, y, className }: KogLogoBlockProps) {
  return <rect x={x} y={y} width="8" height="8" rx="2" className={className} />;
}
