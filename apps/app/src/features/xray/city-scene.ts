import * as THREE from "three";
import { attachCameraGuard } from "./city-camera-guard";
import type { BuildingNode, CityLayout } from "./city-layout";
import { type CityProjection, projectCity } from "./city-projection";
import { createCityWorld } from "./city-world";

export type CitySceneController = {
  setSelected: (path: string | null) => void;
  flyToDistrict: (name: string) => void;
  resetView: () => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

type MountOptions = {
  container: HTMLElement;
  layout: CityLayout;
  initialSelected: string | null;
  onSelect: (node: BuildingNode) => void;
  onHover: (node: BuildingNode | null) => void;
  onProject: (projection: CityProjection) => void;
};

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function mountCityScene(opts: MountOptions): CitySceneController | null {
  const { container, layout } = opts;
  const world = createCityWorld(container, layout);
  if (!world) return null;

  const {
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
  } = world;

  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let selectedPath: string | null = opts.initialSelected;
  let hoveredIdx: number | null = null;
  let rafId = 0;
  let needsRender = true;

  let flyStartMs = 0;
  let flyActive = false;
  const flyFromCam = new THREE.Vector3();
  const flyToCam = new THREE.Vector3();
  const flyFromTarget = new THREE.Vector3();
  const flyToTarget = new THREE.Vector3();

  const pathToIndex = new Map<string, number>();
  layout.buildings.forEach((b, idx) => {
    pathToIndex.set(b.file.path, idx);
  });

  function initColors() {
    layout.buildings.forEach((b, idx) => {
      instanced.setColorAt(idx, b.baseColor);
    });
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  }

  function updateHoverColor(prevIdx: number | null, nextIdx: number | null) {
    if (prevIdx !== null) {
      const prev = layout.buildings[prevIdx];
      if (prev) instanced.setColorAt(prevIdx, prev.baseColor);
    }
    if (nextIdx !== null) {
      const next = layout.buildings[nextIdx];
      if (next) {
        colorTmp.copy(next.baseColor).offsetHSL(0, 0, 0.08);
        instanced.setColorAt(nextIdx, colorTmp);
      }
    }
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  }

  function updateSelection() {
    const selIdx =
      selectedPath !== null ? pathToIndex.get(selectedPath) : undefined;
    const sel = selIdx !== undefined ? layout.buildings[selIdx] : undefined;
    if (sel) {
      selectionGroup.visible = true;
      selOutline.position.set(sel.x, 0.14 + sel.height / 2, sel.z);
      selOutline.scale.set(sel.width + 0.06, sel.height + 0.02, sel.depth + 0.06);
      selHalo.position.set(sel.x, 0.155, sel.z);
      selHalo.scale.set(sel.width, 1, sel.depth);
    } else {
      selectionGroup.visible = false;
    }
  }

  const startMs = performance.now();
  function updateMatrices(nowMs: number): boolean {
    let animating = false;
    layout.buildings.forEach((b, idx) => {
      let factor = 1;
      if (!reduceMotion) {
        const delay = (districtIndex.get(b.district) ?? 0) * 38;
        const elapsed = nowMs - startMs - delay;
        if (elapsed < 520) {
          const t = Math.max(0, Math.min(1, elapsed / 520));
          factor = 0.85 + 0.15 * easeOutCubic(t);
          animating = true;
        }
      }
      const h = b.height * factor;
      dummy.position.set(b.x, 0.14 + h / 2, b.z);
      dummy.scale.set(b.width, h, b.depth);
      dummy.updateMatrix();
      instanced.setMatrixAt(idx, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    return animating;
  }

  let entranceActive = updateMatrices(startMs);
  initColors();
  updateSelection();

  function projectLabels() {
    const hovered =
      hoveredIdx !== null ? (layout.buildings[hoveredIdx] ?? null) : null;
    opts.onProject(
      projectCity(camera, layout, container.clientWidth, container.clientHeight, hovered),
    );
  }

  function startFlyTo(target: THREE.Vector3, camOffset: THREE.Vector3) {
    if (reduceMotion) {
      controls.target.copy(target);
      camera.position.copy(target).add(camOffset);
      controls.update();
      requestRender();
      return;
    }
    flyFromCam.copy(camera.position);
    flyFromTarget.copy(controls.target);
    flyToTarget.copy(target);
    flyToCam.copy(target).add(camOffset);
    flyStartMs = performance.now();
    flyActive = true;
    requestRender();
  }

  function requestRender() {
    needsRender = true;
    if (rafId === 0) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(nowMs: number) {
    rafId = 0;
    if (entranceActive) {
      entranceActive = updateMatrices(nowMs);
      needsRender = true;
    }
    if (flyActive) {
      const t = Math.min(1, (nowMs - flyStartMs) / 650);
      const eased = easeOutCubic(t);
      camera.position.lerpVectors(flyFromCam, flyToCam, eased);
      controls.target.lerpVectors(flyFromTarget, flyToTarget, eased);
      if (t >= 1) flyActive = false;
      needsRender = true;
    }

    const dampingActive = controls.update();
    if (needsRender || dampingActive) {
      renderer.render(scene, camera);
      projectLabels();
      needsRender = false;
    }
    if (entranceActive || flyActive || dampingActive) {
      rafId = requestAnimationFrame(tick);
    }
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function hitTest(event: MouseEvent): number | null {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(instanced);
    return hits[0]?.instanceId ?? null;
  }

  const pointerDown = { x: 0, y: 0 };
  function onPointerDown(event: PointerEvent) {
    flyActive = false;
    pointerDown.x = event.clientX;
    pointerDown.y = event.clientY;
  }
  function onPointerMove(event: PointerEvent) {
    if (event.buttons !== 0) return;
    const idx = hitTest(event);
    if (idx !== hoveredIdx) {
      const prevIdx = hoveredIdx;
      hoveredIdx = idx;
      renderer.domElement.style.cursor = idx !== null ? "pointer" : "grab";
      updateHoverColor(prevIdx, idx);
      requestRender();
      opts.onHover(idx !== null ? (layout.buildings[idx] ?? null) : null);
    }
  }
  function onClick(event: PointerEvent) {
    if (Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 4) return;
    const idx = hitTest(event);
    if (idx !== null) {
      const node = layout.buildings[idx];
      if (node) {
        opts.onSelect(node);
        startFlyTo(
          new THREE.Vector3(node.x, node.height * 0.45, node.z),
          new THREE.Vector3(7, 7.5, 7.5).addScalar(node.height * 0.35),
        );
      }
    }
  }

  controls.addEventListener("change", requestRender);
  const detachGuard = attachCameraGuard({
    canvas: renderer.domElement,
    camera,
    controls,
    layout,
    isOverBuilding: (event) => hitTest(event) !== null,
    onReset: () => startFlyTo(defaultTarget, defaultCamPos),
  });
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("click", onClick);
  requestRender();

  return {
    setSelected(path) {
      selectedPath = path;
      updateSelection();
      requestRender();
    },
    flyToDistrict(name) {
      const pad = layout.districts.find((d) => d.name === name);
      if (pad) {
        const span = Math.max(pad.width, pad.depth, 6);
        startFlyTo(
          new THREE.Vector3(pad.x, 0.5, pad.z),
          new THREE.Vector3(span * 1.1, span * 1.05, span * 1.15),
        );
      }
    },
    resetView() {
      startFlyTo(defaultTarget, defaultCamPos);
    },
    resize(w, h) {
      const safeW = Math.max(1, w);
      const safeH = Math.max(1, h);
      camera.aspect = safeW / safeH;
      camera.updateProjectionMatrix();
      renderer.setSize(safeW, safeH);
      requestRender();
    },
    dispose() {
      cancelAnimationFrame(rafId);
      controls.removeEventListener("change", requestRender);
      detachGuard();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("click", onClick);
      world.dispose();
    },
  };
}
