import type { Locale } from "./locales";

type FlagShape =
  | { kind: "rect"; x: number; y: number; width: number; height: number; fill: string }
  | { kind: "circle"; cx: number; cy: number; r: number; fill: string };

export const FLAG_VIEWBOX = { width: 60, height: 40 } as const;

const { width: W, height: H } = FLAG_VIEWBOX;

function band(y: number, height: number, fill: string): FlagShape {
  return { kind: "rect", x: 0, y, width: W, height, fill };
}

function column(x: number, width: number, fill: string): FlagShape {
  return { kind: "rect", x, y: 0, width, height: H, fill };
}

const US_STRIPE = H / 13;

const usRedStripes: FlagShape[] = Array.from({ length: 7 }, (_, index) =>
  band(index * 2 * US_STRIPE, US_STRIPE, "#B22234"),
);

const usStars: FlagShape[] = Array.from({ length: 12 }, (_, index) => ({
  kind: "circle",
  cx: 3 + (index % 4) * 5.5 + (Math.floor(index / 4) % 2) * 2.75,
  cy: 3.6 + Math.floor(index / 4) * 7.2,
  r: 1.1,
  fill: "#FFFFFF",
}));

export const FLAG_SHAPES: Record<Locale, FlagShape[]> = {
  en: [
    band(0, H, "#FFFFFF"),
    ...usRedStripes,
    { kind: "rect", x: 0, y: 0, width: W * 0.4, height: US_STRIPE * 7, fill: "#3C3B6E" },
    ...usStars,
  ],
  fr: [column(0, W / 3, "#002395"), column(W / 3, W / 3, "#FFFFFF"), column((2 * W) / 3, W / 3, "#ED2939")],
  es: [band(0, H, "#AA151B"), band(H / 4, H / 2, "#F1BF00")],
  de: [band(0, H / 3, "#000000"), band(H / 3, H / 3, "#DD0000"), band((2 * H) / 3, H / 3, "#FFCE00")],
  ja: [band(0, H, "#FFFFFF"), { kind: "circle", cx: W / 2, cy: H / 2, r: H * 0.3, fill: "#BC002D" }],
};
