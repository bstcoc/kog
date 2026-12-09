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
