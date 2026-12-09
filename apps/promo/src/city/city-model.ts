import {
  DEMO_CITY,
  DEMO_CITY_GRID,
  DEMO_HOT_DISTRICT,
  tallestHotBuilding,
} from "@kog/demo";
import * as THREE from "three";
import { EASE_IN_OUT, EASE_OUT, mix, progress } from "../lib/motion";

export const CITY = DEMO_CITY;
export { tallestHotBuilding };

export function riseFactor(frame: number, district: number): number {
  const order = (district % DEMO_CITY_GRID) + Math.floor(district / DEMO_CITY_GRID);
  return progress(frame, 6 + order * 7, 54);
}

export function cameraAt(frame: number, aspect: number): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 600);
  const t = progress(frame, 0, 470, EASE_IN_OUT);
  const zoom = progress(frame, 0, 470, EASE_OUT);
  const hot = CITY.pads[DEMO_HOT_DISTRICT];
  const target = new THREE.Vector3(mix(0, hot?.x ?? 0, t * 0.7), mix(4, 5.5, t), mix(0, hot?.z ?? 0, t * 0.7));
  const angle = mix(0.95, 0.15, t);
  const radius = mix(62, 40, zoom) * (aspect < 1 ? 1.7 : 1);
  const elevation = mix(48, 24, t);
  camera.position.set(target.x + Math.sin(angle) * radius, elevation, target.z + Math.cos(angle) * radius);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  return camera;
}
