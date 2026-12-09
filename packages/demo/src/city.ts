type DemoBuilding = {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  district: number;
  score: number;
  inDiff: boolean;
};

type DemoPad = { x: number; z: number; size: number };

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export const DEMO_CITY_GRID = 4;
export const DEMO_HOT_DISTRICT = 5;
const PAD_SIZE = 7.2;
const PAD_GAP = 1.6;

function buildDemoCity(): { pads: DemoPad[]; buildings: DemoBuilding[] } {
  const random = seeded(42);
  const pads: DemoPad[] = [];
  const buildings: DemoBuilding[] = [];
  const span = DEMO_CITY_GRID * PAD_SIZE + (DEMO_CITY_GRID - 1) * PAD_GAP;
  for (let row = 0; row < DEMO_CITY_GRID; row += 1) {
    for (let col = 0; col < DEMO_CITY_GRID; col += 1) {
      const district = row * DEMO_CITY_GRID + col;
      const px = -span / 2 + PAD_SIZE / 2 + col * (PAD_SIZE + PAD_GAP);
      const pz = -span / 2 + PAD_SIZE / 2 + row * (PAD_SIZE + PAD_GAP);
      pads.push({ x: px, z: pz, size: PAD_SIZE });
      const cells = 3 + Math.floor(random() * 2);
      const cell = (PAD_SIZE - 0.8) / cells;
      const heat = district === DEMO_HOT_DISTRICT ? 1 : random() * 0.5;
      for (let i = 0; i < cells; i += 1) {
        for (let j = 0; j < cells; j += 1) {
          if (random() < 0.12) continue;
          const footprint = cell * lerp(0.5, 0.86, random());
          const churn = random() ** 2.4 * heat + random() * 0.12;
          const score = Math.min(96, churn * 95 + random() * 18);
          buildings.push({
            x: px - PAD_SIZE / 2 + 0.4 + cell * (i + 0.5),
            z: pz - PAD_SIZE / 2 + 0.4 + cell * (j + 0.5),
            width: footprint,
            depth: footprint * lerp(0.8, 1, random()),
            height: 0.5 + churn * 7.5,
            district,
            score,
            inDiff: random() < (district === DEMO_HOT_DISTRICT ? 0.35 : 0.06),
          });
        }
      }
    }
  }
  return { pads, buildings };
}

export const DEMO_CITY = buildDemoCity();

export function tallestHotBuilding(): DemoBuilding | undefined {
  return DEMO_CITY.buildings
    .filter((building) => building.district === DEMO_HOT_DISTRICT)
    .sort((a, b) => b.height - a.height)[0];
}
