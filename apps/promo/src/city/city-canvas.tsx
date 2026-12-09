import { CITY_LIGHTING, RISK_RAMP } from "@kog/ui";
import { configureCityRenderer, riskRampColor } from "@kog/ui/city";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { CITY, cameraAt, riseFactor } from "./city-model";

type CityWorld = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  towers: THREE.InstancedMesh;
  roofs: THREE.InstancedMesh;
  width: number;
  height: number;
  dispose: () => void;
};

const ROOF_HEIGHT = 0.12;
const DIFF_BUILDINGS = CITY.buildings.filter((building) => building.inDiff);

function createWorld(canvas: HTMLCanvasElement, width: number, height: number): CityWorld {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.setClearColor(CITY_LIGHTING.surface, 0);
  configureCityRenderer(renderer);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(CITY_LIGHTING.surface, 70, 140);
  scene.add(new THREE.HemisphereLight(CITY_LIGHTING.surface, CITY_LIGHTING.groundBounce, 1.5));
  const sun = new THREE.DirectionalLight(CITY_LIGHTING.surface, 1.25);
  sun.position.set(26, 40, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(CITY_LIGHTING.skyFill, 0.4);
  fill.position.set(-24, 14, -24);
  scene.add(fill);

  const floorGeometry = new THREE.PlaneGeometry(400, 400);
  const floorMaterial = new THREE.ShadowMaterial({ opacity: 0.07 });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const padGeometry = new THREE.BoxGeometry(1, 1, 1);
  const padMaterial = new THREE.MeshStandardMaterial({ color: CITY_LIGHTING.surface, roughness: 0.85 });
  for (const pad of CITY.pads) {
    const mesh = new THREE.Mesh(padGeometry, padMaterial);
    mesh.scale.set(pad.size, 0.14, pad.size);
    mesh.position.set(pad.x, 0.07, pad.z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const towerGeometry = new THREE.BoxGeometry(1, 1, 1);
  const towerMaterial = new THREE.MeshStandardMaterial({ roughness: 0.48, metalness: 0.02 });
  const towers = new THREE.InstancedMesh(towerGeometry, towerMaterial, CITY.buildings.length);
  towers.castShadow = true;
  towers.receiveShadow = true;
  CITY.buildings.forEach((building, index) => towers.setColorAt(index, riskRampColor(building.score)));
  scene.add(towers);

  const roofGeometry = new THREE.BoxGeometry(1, 1, 1);
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: RISK_RAMP.inDiff,
    emissive: RISK_RAMP.inDiff,
    emissiveIntensity: 0.3,
    roughness: 0.25,
  });
  const roofs = new THREE.InstancedMesh(roofGeometry, roofMaterial, DIFF_BUILDINGS.length);
  scene.add(roofs);

  const dispose = () => {
    floorGeometry.dispose();
    padGeometry.dispose();
    towerGeometry.dispose();
    roofGeometry.dispose();
    floorMaterial.dispose();
    padMaterial.dispose();
    towerMaterial.dispose();
    roofMaterial.dispose();
    towers.dispose();
    roofs.dispose();
    renderer.dispose();
  };

  return { renderer, scene, towers, roofs, width, height, dispose };
}

function placeBuildings(world: CityWorld, frame: number): void {
  const dummy = new THREE.Object3D();
  CITY.buildings.forEach((building, index) => {
    const height = Math.max(0.01, building.height * riseFactor(frame, building.district));
    dummy.position.set(building.x, 0.14 + height / 2, building.z);
    dummy.scale.set(building.width, height, building.depth);
    dummy.updateMatrix();
    world.towers.setMatrixAt(index, dummy.matrix);
  });
  world.towers.instanceMatrix.needsUpdate = true;
  DIFF_BUILDINGS.forEach((building, index) => {
    const height = building.height * riseFactor(frame, building.district);
    dummy.position.set(building.x, 0.14 + height + ROOF_HEIGHT / 2, building.z);
    dummy.scale.set(building.width + 0.04, height > 0.05 ? ROOF_HEIGHT : 0.0001, building.depth + 0.04);
    dummy.updateMatrix();
    world.roofs.setMatrixAt(index, dummy.matrix);
  });
  world.roofs.instanceMatrix.needsUpdate = true;
}

type CityCanvasProps = {
  frame: number;
  width: number;
  height: number;
};

export function CityCanvas({ frame, width, height }: CityCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<CityWorld | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    worldRef.current ??= createWorld(canvas, width, height);
    const world = worldRef.current;
    if (world.width !== width || world.height !== height) {
      world.renderer.setSize(width, height, false);
      world.width = width;
      world.height = height;
    }
    placeBuildings(world, frame);
    world.renderer.render(world.scene, cameraAt(frame, width / height));
  }, [frame, width, height]);

  useLayoutEffect(
    () => () => {
      worldRef.current?.dispose();
      worldRef.current = null;
    },
    [],
  );

  return <canvas ref={canvasRef} width={width} height={height} style={{ width, height }} />;
}
