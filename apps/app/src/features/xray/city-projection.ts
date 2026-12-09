import * as THREE from "three";
import type { BuildingNode, CityLayout } from "./city-layout";

export type LabelProjection = {
  name: string;
  x: number;
  y: number;
  opacity: number;
  visible: boolean;
};

export type ScreenAnchor = { x: number; y: number } | null;

export type CityProjection = {
  labels: LabelProjection[];
  hoverAnchor: ScreenAnchor;
};

const tmp = new THREE.Vector3();

function toScreen(camera: THREE.Camera, w: number, h: number) {
  tmp.project(camera);
  return {
    x: (tmp.x * 0.5 + 0.5) * w,
    y: (-tmp.y * 0.5 + 0.5) * h,
    inFront: tmp.z < 1,
  };
}

export function projectCity(
  camera: THREE.Camera,
  layout: CityLayout,
  w: number,
  h: number,
  hovered: BuildingNode | null,
): CityProjection {
  const labels = layout.districts.map((d) => {
    tmp.set(d.x, 0.35, d.z + d.depth / 2 + 0.35);
    const dist = camera.position.distanceTo(tmp);
    const { x, y, inFront } = toScreen(camera, w, h);
    const visible = inFront && x > 24 && x < w - 24 && y > 20 && y < h - 20;
    const opacity = Math.max(
      0.35,
      Math.min(0.95, 1.25 - dist / (layout.radius * 3.4)),
    );
    return { name: d.name, x, y, opacity, visible };
  });

  let hoverAnchor: ScreenAnchor = null;
  if (hovered) {
    tmp.set(hovered.x, 0.14 + hovered.height + 0.05, hovered.z);
    const { x, y, inFront } = toScreen(camera, w, h);
    if (inFront) hoverAnchor = { x, y };
  }
  return { labels, hoverAnchor };
}
