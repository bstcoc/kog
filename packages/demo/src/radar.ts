type DemoRiskTier = "high" | "medium" | "low";

type DemoChangedFile = {
  path: string;
  score: number;
  tier: DemoRiskTier;
  added: number;
  removed: number;
  reason: string;
};

export const CHANGED_FILES: DemoChangedFile[] = [
  { path: "src/auth/session-store.ts", score: 87, tier: "high", added: 142, removed: 61, reason: "Sensitive Zone · no test updated" },
  { path: "db/migrations/0042-billing.sql", score: 81, tier: "high", added: 58, removed: 4, reason: "Migration · billing schema" },
  { path: "src/payments/charge-card.ts", score: 74, tier: "high", added: 96, removed: 38, reason: "Rewrite ratio 0.62 · Hotspot" },
  { path: "src/api/routes/orders.ts", score: 58, tier: "medium", added: 44, removed: 12, reason: "31 commits in 90 days" },
  { path: ".github/workflows/deploy.yml", score: 52, tier: "medium", added: 9, removed: 3, reason: "CI pipeline change" },
  { path: "src/ui/checkout-form.tsx", score: 41, tier: "medium", added: 27, removed: 19, reason: "Deep nesting · 6 levels" },
  { path: "src/lib/format-price.ts", score: 18, tier: "low", added: 6, removed: 2, reason: "Paired test updated" },
  { path: "README.md", score: 6, tier: "low", added: 4, removed: 1, reason: "Docs only" },
];

export const ALPHABETICAL_FILES: DemoChangedFile[] = [...CHANGED_FILES].sort((a, b) =>
  a.path.localeCompare(b.path),
);
