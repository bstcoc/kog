import { CITY, tallestHotBuilding } from "@kog/promo/src/city/city-model";
import type * as THREE from "three";

export { CITY };

type Building = (typeof CITY.buildings)[number];

const GRID = 4;
const RISE_DELAY_MS = 90;
const RISE_DURATION_MS = 900;

function easeOut(t: number): number {
  return 1 - (1 - t) ** 4;
}

function riseOrder(building: Building): number {
  return (building.district % GRID) + Math.floor(building.district / GRID);
}

export function riseAt(elapsedMs: number, building: Building): number {
  const t = (elapsedMs - riseOrder(building) * RISE_DELAY_MS) / RISE_DURATION_MS;
  return easeOut(Math.min(1, Math.max(0, t)));
}

export const RISE_TOTAL_MS = (GRID * 2 - 2) * RISE_DELAY_MS + RISE_DURATION_MS;

const HOTSPOT = tallestHotBuilding();

export function placeCamera(camera: THREE.PerspectiveCamera, angle: number, aspect: number): void {
  const target = { x: (HOTSPOT?.x ?? 0) * 0.35, y: 3, z: (HOTSPOT?.z ?? 0) * 0.35 };
  const radius = 54 * Math.min(1.45, Math.max(1, 1.25 / aspect));
  camera.aspect = aspect;
  camera.position.set(target.x + Math.sin(angle) * radius, 34, target.z + Math.cos(angle) * radius);
  camera.lookAt(target.x, target.y, target.z);
  camera.updateProjectionMatrix();
}
