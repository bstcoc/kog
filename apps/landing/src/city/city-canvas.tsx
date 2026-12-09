import { useEffect, useRef } from "react";
import { useLandingMessages } from "../i18n/use-landing-messages";
import { useReducedMotion } from "../lib/use-media-query";
import { placeCamera, RISE_TOTAL_MS } from "./city-model";
import { type CityWorld, createWorld, disposeWorld, placeBuildings } from "./city-world";

const START_ANGLE = 0.85;
const ORBIT_RADIANS_PER_MS = 0.00004;

export function CityCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const { xray } = useLandingMessages();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let world: CityWorld;
    try {
      world = createWorld(canvas);
    } catch {
      return;
    }
    let visible = false;
    let frame = 0;
    let startedAt: number | null = null;
    let elapsed = reduced ? RISE_TOTAL_MS : 0;
    let buildingsSettled = false;

    function draw() {
      if (!canvas) return;
      if (!buildingsSettled) {
        placeBuildings(world, elapsed);
        if (elapsed >= RISE_TOTAL_MS) {
          buildingsSettled = true;
        }
      }
      const orbit = reduced ? 0 : Math.max(0, elapsed - RISE_TOTAL_MS) * ORBIT_RADIANS_PER_MS;
      placeCamera(world.camera, START_ANGLE - orbit, canvas.clientWidth / Math.max(1, canvas.clientHeight));
      world.renderer.render(world.scene, world.camera);
    }

    function tick(now: number) {
      startedAt ??= now - elapsed;
      elapsed = now - startedAt;
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    }

    function resize() {
      if (!canvas) return;
      world.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      draw();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (reduced) return;
      if (visible && frame === 0) {
        startedAt = null;
        frame = requestAnimationFrame(tick);
      }
    });
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      disposeWorld(world);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-full w-full"
      role="img"
      aria-label={xray.cityLabel}
    />
  );
}
