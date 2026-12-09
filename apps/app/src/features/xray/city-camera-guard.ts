import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { CityLayout } from "./city-layout";

type CameraGuardOptions = {
  canvas: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  layout: CityLayout;
  isOverBuilding: (event: MouseEvent) => boolean;
  onReset: () => void;
};

export function attachCameraGuard(opts: CameraGuardOptions): () => void {
  const { canvas, camera, controls, layout, isOverBuilding, onReset } = opts;
  const limit = layout.radius * 0.72;
  const recenterFrom = Math.max(layout.radius * 1.1, 24);
  const recenterSpan = layout.radius * 1.3;
  const center = new THREE.Vector3(0, 0, 0);
  const shift = new THREE.Vector3();

  function onChange() {
    const target = controls.target;
    const distance = camera.position.distanceTo(target);
    const pull = THREE.MathUtils.clamp(
      (distance - recenterFrom) / recenterSpan,
      0,
      1,
    );
    shift.copy(center).sub(target).multiplyScalar(pull * 0.18);
    shift.x += THREE.MathUtils.clamp(target.x, -limit, limit) - target.x;
    shift.z += THREE.MathUtils.clamp(target.z, -limit, limit) - target.z;
    shift.y += THREE.MathUtils.clamp(target.y, 0, 6) - target.y;
    if (shift.lengthSq() < 1e-8) return;
    target.add(shift);
    camera.position.add(shift);
  }

  function onDoubleClick(event: MouseEvent) {
    if (!isOverBuilding(event)) onReset();
  }

  function onKeyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (event.key !== "Escape" && key !== "f") return;
    if (key === "f" && (event.metaKey || event.ctrlKey || event.altKey)) return;
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) return;
    onReset();
  }

  controls.addEventListener("change", onChange);
  canvas.addEventListener("dblclick", onDoubleClick);
  window.addEventListener("keydown", onKeyDown);
  return () => {
    controls.removeEventListener("change", onChange);
    canvas.removeEventListener("dblclick", onDoubleClick);
    window.removeEventListener("keydown", onKeyDown);
  };
}
