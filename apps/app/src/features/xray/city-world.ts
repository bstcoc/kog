import * as THREE from "three";
import { CITY_LIGHTING, RISK_RAMP } from "@kog/ui";
import { configureCityRenderer } from "@kog/ui/city";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { CityLayout } from "./city-layout";

type CityWorld = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  instanced: THREE.InstancedMesh;
  districtIndex: Map<string, number>;
  defaultCamPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  selectionGroup: THREE.Group;
  selOutline: THREE.LineSegments;
  selHalo: THREE.Mesh;
  dispose: () => void;
};

export function createCityWorld(
  container: HTMLElement,
  layout: CityLayout,
): CityWorld | null {
  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  const bgHex = CITY_LIGHTING.surface;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(width, height);
  renderer.setClearColor(bgHex, 1);
  configureCityRenderer(renderer);
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);
  scene.fog = new THREE.Fog(bgHex, layout.radius * 4.5, layout.radius * 9);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 600);
  const defaultCamPos = new THREE.Vector3(
    layout.radius * 1.3,
    layout.radius * 1.15,
    layout.radius * 1.35,
  );
  const defaultTarget = new THREE.Vector3(0, 0, 0);
  camera.position.copy(defaultCamPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2.12;
  controls.minDistance = 5;
  controls.maxDistance = layout.radius * 3.2;

  scene.add(new THREE.HemisphereLight(CITY_LIGHTING.surface, CITY_LIGHTING.groundBounce, 1.5));

  const sun = new THREE.DirectionalLight(CITY_LIGHTING.surface, 1.25);
  sun.position.set(
    layout.radius * 1.15,
    layout.radius * 1.7,
    layout.radius * 0.85,
  );
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const bound = layout.radius * 1.45;
  sun.shadow.camera.left = -bound;
  sun.shadow.camera.right = bound;
  sun.shadow.camera.top = bound;
  sun.shadow.camera.bottom = -bound;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = layout.radius * 5;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const skyFill = new THREE.DirectionalLight(CITY_LIGHTING.skyFill, 0.4);
  skyFill.position.set(-layout.radius, layout.radius * 0.6, -layout.radius);
  scene.add(skyFill);

  const floorGeo = new THREE.PlaneGeometry(
    layout.radius * 10,
    layout.radius * 10,
  );
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.07 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const padMat = new THREE.MeshStandardMaterial({
    color: CITY_LIGHTING.surface,
    roughness: 0.85,
    metalness: 0,
  });
  const disposableGeos: THREE.BufferGeometry[] = [floorGeo];
  const districtIndex = new Map<string, number>();

  const padMesh =
    layout.districts.length > 0
      ? new THREE.InstancedMesh(boxGeo, padMat, layout.districts.length)
      : null;
  if (padMesh) {
    const padDummy = new THREE.Object3D();
    layout.districts.forEach((d, idx) => {
      districtIndex.set(d.name, idx);
      padDummy.position.set(d.x, 0.07, d.z);
      padDummy.scale.set(d.width, 0.14, d.depth);
      padDummy.updateMatrix();
      padMesh.setMatrixAt(idx, padDummy.matrix);
    });
    padMesh.instanceMatrix.needsUpdate = true;
    padMesh.receiveShadow = true;
    scene.add(padMesh);
  }

  const buildingMat = new THREE.MeshStandardMaterial({
    roughness: 0.48,
    metalness: 0.02,
  });
  const instanced = new THREE.InstancedMesh(
    boxGeo,
    buildingMat,
    layout.buildings.length,
  );
  instanced.castShadow = true;
  instanced.receiveShadow = true;
  scene.add(instanced);

  const changedIndices: number[] = [];
  layout.buildings.forEach((b, idx) => {
    if (b.isChanged) changedIndices.push(idx);
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: RISK_RAMP.inDiff,
    emissive: RISK_RAMP.inDiff,
    emissiveIntensity: 0.3,
    roughness: 0.25,
  });
  const roofMesh =
    changedIndices.length > 0
      ? new THREE.InstancedMesh(boxGeo, roofMat, changedIndices.length)
      : null;
  if (roofMesh) {
    const roofDummy = new THREE.Object3D();
    changedIndices.forEach((bIdx, rIdx) => {
      const b = layout.buildings[bIdx];
      if (!b) return;
      roofDummy.position.set(b.x, 0.14 + b.height + 0.06, b.z);
      roofDummy.scale.set(b.width + 0.04, 0.12, b.depth + 0.04);
      roofDummy.updateMatrix();
      roofMesh.setMatrixAt(rIdx, roofDummy.matrix);
    });
    roofMesh.instanceMatrix.needsUpdate = true;
    scene.add(roofMesh);
  }

  const selEdgesGeo = new THREE.EdgesGeometry(boxGeo, 30);
  const selEdgesMat = new THREE.LineBasicMaterial({
    color: RISK_RAMP.inDiff,
    transparent: true,
    opacity: 0.95,
  });
  const selOutline = new THREE.LineSegments(selEdgesGeo, selEdgesMat);
  const haloGeo = new THREE.RingGeometry(0.78, 1, 4, 1, Math.PI / 4);
  haloGeo.rotateX(-Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    color: RISK_RAMP.inDiff,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
  });
  const selHalo = new THREE.Mesh(haloGeo, haloMat);
  const selectionGroup = new THREE.Group();
  selectionGroup.visible = false;
  selectionGroup.add(selOutline, selHalo);
  scene.add(selectionGroup);
  disposableGeos.push(boxGeo, selEdgesGeo, haloGeo);

  return {
    renderer,
    scene,
    camera,
    controls,
    instanced,
    districtIndex,
    defaultCamPos,
    defaultTarget,
    selectionGroup,
    selOutline,
    selHalo,
    dispose() {
      controls.dispose();
      padMesh?.dispose();
      instanced.dispose();
      roofMesh?.dispose();
      sun.dispose();
      buildingMat.dispose();
      roofMat.dispose();
      floorMat.dispose();
      padMat.dispose();
      selEdgesMat.dispose();
      haloMat.dispose();
      for (const g of disposableGeos) g.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
