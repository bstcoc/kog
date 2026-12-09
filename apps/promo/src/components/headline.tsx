import { useCurrentFrame } from "remotion";
import { rise } from "../lib/motion";

type HeadlineProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  start?: number;
  size?: number;
};

export function Headline({ eyebrow, title, subtitle, start = 0, size = 64 }: HeadlineProps) {
  const frame = useCurrentFrame();
  const words = title.split(" ");
  const subtitleStart = start + 8 + words.length * 3;
  return (
    <div className="flex flex-col items-center text-center">
      {eyebrow && (
        <span
          className="mb-5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-[20px] font-medium text-primary"
          style={rise(frame, start - 6, 16)}
        >
          {eyebrow}
        </span>
      )}
      <h1
        className="m-0 max-w-[1500px] font-semibold tracking-[-0.035em] text-foreground"
        style={{ fontSize: size, lineHeight: 1.08 }}
      >
        {words.map((word, index) => (
          <span key={`${word}-${index}`} className="inline-block whitespace-pre" style={rise(frame, start + index * 3, 22)}>
            {index < words.length - 1 ? `${word} ` : word}
          </span>
        ))}
      </h1>
      {subtitle && (
        <p
          className="m-0 mt-5 max-w-[1100px] text-[26px] leading-snug text-muted-foreground"
          style={rise(frame, subtitleStart, 16)}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
