export const RISK_RAMP = {
  calm: 0xfafafa,
  warm: 0xffc978,
  medium: 0xff8a1f,
  high: 0xf0362b,
  inDiff: 0x2563eb,
} as const;

export const CITY_LIGHTING = {
  surface: 0xffffff,
  groundBounce: 0xeef0f3,
  skyFill: 0xf1f5f9,
} as const;

type RiskRampStop = { from: number; to: number; t: number };

export function riskRampStop(score: number): RiskRampStop {
  if (score < 30) return { from: RISK_RAMP.calm, to: RISK_RAMP.calm, t: 0 };
  if (score < 45) return { from: RISK_RAMP.calm, to: RISK_RAMP.warm, t: (score - 30) / 15 };
  if (score < 65) return { from: RISK_RAMP.warm, to: RISK_RAMP.medium, t: (score - 45) / 20 };
  return { from: RISK_RAMP.medium, to: RISK_RAMP.high, t: Math.min(1, (score - 65) / 25) };
}

export function riskRampCss(score: number): string {
  const { from, to, t } = riskRampStop(score);
  const r = Math.round(((from >> 16) & 255) + (((to >> 16) & 255) - ((from >> 16) & 255)) * t);
  const g = Math.round(((from >> 8) & 255) + (((to >> 8) & 255) - ((from >> 8) & 255)) * t);
  const b = Math.round((from & 255) + ((to & 255) - (from & 255)) * t);
  return `rgb(${r} ${g} ${b})`;
}
