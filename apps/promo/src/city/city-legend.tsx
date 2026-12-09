import { rise } from "../lib/motion";

export function Legend({ frame }: { frame: number }) {
  return (
    <div
      className="kog-floating flex items-center gap-6 rounded-2xl px-5 py-3.5 text-[18px] text-muted-foreground"
      style={rise(frame, 150, 18)}
    >
      <span className="flex items-center gap-3">
        Risk
        <span
          className="bg-risk-ramp h-2.5 w-36 rounded-full"
        />
      </span>
      <span className="h-5 w-px bg-border" />
      <span className="flex items-center gap-2.5">
        <span className="h-3 w-3 rounded-[4px] bg-primary" />
        In current diff
      </span>
      <span className="h-5 w-px bg-border" />
      <span>Height = 90-day churn</span>
    </div>
  );
}
