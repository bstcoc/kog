import { riskRampColor } from "@kog/ui/city";
import * as THREE from "three";
import type { FileHealth } from "../../lib/types";

export type BuildingNode = {
  file: FileHealth;
  district: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  baseColor: THREE.Color;
  isChanged: boolean;
};

export type DistrictPad = {
  name: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  maxHeight: number;
};

export type CityLayout = {
  buildings: BuildingNode[];
  districts: DistrictPad[];
  radius: number;
};

export function districtOf(path: string): string {
  const parts = path.split("/");
  if (parts.length <= 1) return "root";
  if (parts.length >= 3) return `${parts[0]}/${parts[1]}`;
  return parts[0] ?? "root";
}

export function buildCityLayout(files: FileHealth[]): CityLayout {
  const byDistrict = new Map<string, FileHealth[]>();
  for (const f of files) {
    const d = districtOf(f.path);
    const list = byDistrict.get(d);
    if (list) list.push(f);
    else byDistrict.set(d, [f]);
  }

  const districtNames = Array.from(byDistrict.keys()).sort();
  const blocks: {
    name: string;
    width: number;
    depth: number;
    maxHeight: number;
    items: { file: FileHealth; lx: number; lz: number; w: number; h: number }[];
  }[] = [];

  for (const name of districtNames) {
    const group = byDistrict.get(name) ?? [];
    const sorted = [...group].sort((a, b) => b.signals.loc - a.signals.loc);
    const cols = Math.max(1, Math.ceil(Math.sqrt(sorted.length)));
    const gap = 0.48;
    const cellStep = 1.85;
    const pad = 0.85;
    let maxHeight = 0;

    const items = sorted.map((file, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const footprint = Math.min(
        2,
        Math.max(1.2, Math.sqrt(Math.max(file.signals.loc, 10)) * 0.1),
      );
      const height = Math.min(
        11.5,
        0.65 +
          Math.log2(file.signals.churn_90d + 1) * 1.55 +
          file.risk_score * 0.028,
      );
      maxHeight = Math.max(maxHeight, height);
      return {
        file,
        lx: col * (cellStep + gap),
        lz: row * (cellStep + gap),
        w: footprint,
        h: height,
      };
    });

    const rows = Math.ceil(sorted.length / cols);
    const width = Math.max(2.4, cols * (cellStep + gap) - gap + pad * 2);
    const depth = Math.max(2.4, rows * (cellStep + gap) - gap + pad * 2);
    blocks.push({ name, width, depth, maxHeight, items });
  }

  const gridCols = Math.max(1, Math.ceil(Math.sqrt(blocks.length)));
  const avenue = 2.1;
  const colWidths = new Array<number>(gridCols).fill(0);
  const rowDepths = new Array<number>(Math.ceil(blocks.length / gridCols)).fill(
    0,
  );

  blocks.forEach((b, i) => {
    const c = i % gridCols;
    const r = Math.floor(i / gridCols);
    colWidths[c] = Math.max(colWidths[c] ?? 0, b.width);
    rowDepths[r] = Math.max(rowDepths[r] ?? 0, b.depth);
  });

  const totalW =
    colWidths.reduce((a, b) => a + b, 0) + Math.max(0, gridCols - 1) * avenue;
  const totalD =
    rowDepths.reduce((a, b) => a + b, 0) +
    Math.max(0, rowDepths.length - 1) * avenue;

  const buildings: BuildingNode[] = [];
  const districts: DistrictPad[] = [];

  blocks.forEach((b, i) => {
    const c = i % gridCols;
    const r = Math.floor(i / gridCols);
    const ox =
      colWidths.slice(0, c).reduce((a, v) => a + v + avenue, 0) - totalW / 2;
    const oz =
      rowDepths.slice(0, r).reduce((a, v) => a + v + avenue, 0) - totalD / 2;

    districts.push({
      name: b.name,
      x: ox + b.width / 2,
      z: oz + b.depth / 2,
      width: b.width,
      depth: b.depth,
      maxHeight: b.maxHeight,
    });

    const innerOffsetX = ox + 0.85 + 0.78;
    const innerOffsetZ = oz + 0.85 + 0.78;

    for (const item of b.items) {
      buildings.push({
        file: item.file,
        district: b.name,
        x: innerOffsetX + item.lx,
        z: innerOffsetZ + item.lz,
        width: item.w,
        depth: item.w,
        height: item.h,
        baseColor: riskRampColor(item.file.risk_score),
        isChanged: item.file.diff_status !== "unchanged",
      });
    }
  });

  const radius = Math.max(11, Math.hypot(totalW, totalD) * 0.56);
  return { buildings, districts, radius };
}
