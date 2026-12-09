import { riskRampColor } from "@kog/ui/city";
import * as THREE from "three";
import { EASE_IN_OUT, EASE_OUT, mix, progress } from "../lib/motion";

type Building = {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  district: number;
  color: THREE.Color;
  inDiff: boolean;
};

type Pad = { x: number; z: number; size: number };

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const GRID = 4;
const PAD_SIZE = 7.2;
const PAD_GAP = 1.6;
const HOT_DISTRICT = 5;

function buildCity(): { pads: Pad[]; buildings: Building[] } {
  const random = seeded(42);
  const pads: Pad[] = [];
  const buildings: Building[] = [];
  const span = GRID * PAD_SIZE + (GRID - 1) * PAD_GAP;
  for (let row = 0; row < GRID; row += 1) {
    for (let col = 0; col < GRID; col += 1) {
      const district = row * GRID + col;
      const px = -span / 2 + PAD_SIZE / 2 + col * (PAD_SIZE + PAD_GAP);
      const pz = -span / 2 + PAD_SIZE / 2 + row * (PAD_SIZE + PAD_GAP);
      pads.push({ x: px, z: pz, size: PAD_SIZE });
      const cells = 3 + Math.floor(random() * 2);
      const cell = (PAD_SIZE - 0.8) / cells;
      const heat = district === HOT_DISTRICT ? 1 : random() * 0.5;
      for (let i = 0; i < cells; i += 1) {
        for (let j = 0; j < cells; j += 1) {
          if (random() < 0.12) continue;
          const footprint = cell * mix(0.5, 0.86, random());
          const churn = random() ** 2.4 * heat + random() * 0.12;
          const score = Math.min(96, churn * 95 + random() * 18);
          buildings.push({
            x: px - PAD_SIZE / 2 + 0.4 + cell * (i + 0.5),
            z: pz - PAD_SIZE / 2 + 0.4 + cell * (j + 0.5),
            width: footprint,
            depth: footprint * mix(0.8, 1, random()),
            height: 0.5 + churn * 7.5,
            district,
            color: riskRampColor(score),
            inDiff: random() < (district === HOT_DISTRICT ? 0.35 : 0.06),
          });
        }
      }
    }
  }
  return { pads, buildings };
}

export const CITY = buildCity();

export function riseFactor(frame: number, district: number): number {
  const order = (district % GRID) + Math.floor(district / GRID);
  return progress(frame, 6 + order * 7, 54);
}

export function cameraAt(frame: number, aspect: number): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 600);
  const t = progress(frame, 0, 470, EASE_IN_OUT);
  const zoom = progress(frame, 0, 470, EASE_OUT);
  const hot = CITY.pads[HOT_DISTRICT];
  const target = new THREE.Vector3(mix(0, hot?.x ?? 0, t * 0.7), mix(4, 5.5, t), mix(0, hot?.z ?? 0, t * 0.7));
  const angle = mix(0.95, 0.15, t);
  const radius = mix(62, 40, zoom) * (aspect < 1 ? 1.7 : 1);
  const elevation = mix(48, 24, t);
  camera.position.set(target.x + Math.sin(angle) * radius, elevation, target.z + Math.cos(angle) * radius);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  return camera;
}

export function tallestHotBuilding(): Building | undefined {
  return CITY.buildings
    .filter((building) => building.district === HOT_DISTRICT)
    .sort((a, b) => b.height - a.height)[0];
}
