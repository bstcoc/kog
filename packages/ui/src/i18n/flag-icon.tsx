import { cn } from "../lib/utils";
import { FLAG_SHAPES, FLAG_VIEWBOX } from "./flag-shapes";
import type { Locale } from "./locales";

type FlagIconProps = {
  locale: Locale;
  className?: string;
};

export function FlagIcon({ locale, className }: FlagIconProps) {
  return (
    <svg
      viewBox={`0 0 ${FLAG_VIEWBOX.width} ${FLAG_VIEWBOX.height}`}
      aria-hidden="true"
      focusable="false"
      data-flag={locale}
      className={cn("aspect-[3/2] h-3.5 shrink-0 overflow-hidden rounded-[3px] shadow-hairline", className)}
    >
      {FLAG_SHAPES[locale].map((shape, index) =>
        shape.kind === "rect" ? (
          <rect key={index} x={shape.x} y={shape.y} width={shape.width} height={shape.height} fill={shape.fill} />
        ) : (
          <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} fill={shape.fill} />
        ),
      )}
    </svg>
  );
}
