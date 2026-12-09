import { ACESFilmicToneMapping, Color, PCFSoftShadowMap, type WebGLRenderer } from "three";
import { riskRampStop } from "../city-palette";

export function configureCityRenderer(renderer: WebGLRenderer): void {
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
}

export function riskRampColor(score: number): Color {
  const { from, to, t } = riskRampStop(score);
  return new Color(from).lerp(new Color(to), t);
}
