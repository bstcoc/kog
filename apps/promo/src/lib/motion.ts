import type { CSSProperties } from "react";
import { Easing, interpolate } from "remotion";

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

export function progress(
  frame: number,
  start: number,
  duration: number,
  easing: (t: number) => number = EASE_OUT,
): number {
  return interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
}

export function mix(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function rise(frame: number, start: number, distance = 28, duration = 42): CSSProperties {
  const t = progress(frame, start, duration);
  return {
    opacity: t,
    transform: `translateY(${mix(distance, 0, t)}px)`,
    filter: `blur(${mix(8, 0, t)}px)`,
  };
}

export function pop(frame: number, start: number, duration = 36): CSSProperties {
  const t = progress(frame, start, duration);
  return {
    opacity: t,
    transform: `scale(${mix(0.94, 1, t)})`,
    filter: `blur(${mix(6, 0, t)}px)`,
  };
}
