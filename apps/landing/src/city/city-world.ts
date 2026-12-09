import { CITY_LIGHTING, RISK_RAMP } from "@kog/ui";
import { configureCityRenderer } from "@kog/ui/city";
import * as THREE from "three";
import { CITY, riseAt } from "./city-model";

export type CityWorld = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  towers: THREE.InstancedMesh;
  roofs: THREE.InstancedMesh;
};

const PAD_HEIGHT = 0.14;
const ROOF_HEIGHT = 0.12;
const SHADOW_BOUND = 34;
const DIFF_BUILDINGS = CITY.buildings.filter((building) => building.inDiff);

function directional(color: number, intensity: number, position: [number, number, number]): THREE.DirectionalLight {
  const light = new THREE.DirectionalLight(color, intensity);
  light.position.set(...position);
  return light;
}

function lightScene(scene: THREE.Scene): void {
  const sun = directional(CITY_LIGHTING.surface, 1.25, [26, 40, 20]);
  sun.castShadow = true;
  sun.shadow.bias = -0.0004;
  sun.shadow.mapSize.setScalar(2048);
  sun.shadow.camera = new THREE.OrthographicCamera(-SHADOW_BOUND, SHADOW_BOUND, SHADOW_BOUND, -SHADOW_BOUND, 1, 120);
  scene.add(
    new THREE.HemisphereLight(CITY_LIGHTING.surface, CITY_LIGHTING.groundBounce, 1.5),
    sun,
    directional(CITY_LIGHTING.skyFill, 0.4, [-24, 14, -24]),
  );
}

function groundScene(scene: THREE.Scene): void {
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.07 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);
  const padGeometry = new THREE.BoxGeometry(1, PAD_HEIGHT, 1);
  const padMaterial = new THREE.MeshStandardMaterial({ color: CITY_LIGHTING.surface, roughness: 0.85 });
  for (const pad of CITY.pads) {
    const mesh = new THREE.Mesh(padGeometry, padMaterial);
    mesh.scale.set(pad.size, 1, pad.size);
    mesh.position.set(pad.x, PAD_HEIGHT / 2, pad.z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
}

function instanced(material: THREE.Material, count: number): THREE.InstancedMesh {
  return new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, count);
}

export function createWorld(canvas: HTMLCanvasElement): CityWorld {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(CITY_LIGHTING.surface, 0);
  configureCityRenderer(renderer);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(CITY_LIGHTING.surface, 80, 160);
  lightScene(scene);
  groundScene(scene);

  const towers = instanced(new THREE.MeshStandardMaterial({ roughness: 0.48, metalness: 0.02 }), CITY.buildings.length);
  towers.castShadow = true;
  towers.receiveShadow = true;
  CITY.buildings.forEach((building, index) => towers.setColorAt(index, building.color));
  const roofs = instanced(
    new THREE.MeshStandardMaterial({ color: RISK_RAMP.inDiff, emissive: RISK_RAMP.inDiff, emissiveIntensity: 0.3, roughness: 0.25 }),
    DIFF_BUILDINGS.length,
  );
  scene.add(towers, roofs);

  return { renderer, scene, camera: new THREE.PerspectiveCamera(34, 1, 0.1, 600), towers, roofs };
}

export function placeBuildings(world: CityWorld, elapsedMs: number): void {
  const dummy = new THREE.Object3D();
  CITY.buildings.forEach((building, index) => {
    const height = Math.max(0.01, building.height * riseAt(elapsedMs, building));
    dummy.position.set(building.x, PAD_HEIGHT + height / 2, building.z);
    dummy.scale.set(building.width, height, building.depth);
    dummy.updateMatrix();
    world.towers.setMatrixAt(index, dummy.matrix);
  });
  world.towers.instanceMatrix.needsUpdate = true;
  DIFF_BUILDINGS.forEach((building, index) => {
    const height = building.height * riseAt(elapsedMs, building);
    dummy.position.set(building.x, PAD_HEIGHT + height + ROOF_HEIGHT / 2, building.z);
    dummy.scale.set(building.width + 0.04, height > 0.05 ? ROOF_HEIGHT : 0.0001, building.depth + 0.04);
    dummy.updateMatrix();
    world.roofs.setMatrixAt(index, dummy.matrix);
  });
  world.roofs.instanceMatrix.needsUpdate = true;
}

export function disposeWorld(world: CityWorld): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  world.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    if (Array.isArray(object.material)) {
      for (const material of object.material) materials.add(material);
    } else {
      materials.add(object.material);
    }
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  world.towers.dispose();
  world.roofs.dispose();
  world.renderer.dispose();
}
