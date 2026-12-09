import { AbsoluteFill } from "remotion";

export function Backdrop() {
  return (
    <AbsoluteFill className="bg-background">
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--color-hairline) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 30%, transparent 85%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 55% 40% at 50% 0%, color-mix(in oklch, var(--primary) 9%, transparent), transparent 70%)",
        }}
      />
    </AbsoluteFill>
  );
}
