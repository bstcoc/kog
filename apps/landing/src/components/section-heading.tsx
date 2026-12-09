import type { ReactNode } from "react";
import { EyebrowBadge } from "./eyebrow-badge";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  children?: ReactNode;
};

export function SectionHeading({ eyebrow, title, children }: SectionHeadingProps) {
  return (
    <div className="landing-reveal mx-auto flex max-w-2xl flex-col items-center text-center">
      <EyebrowBadge className="mb-5 self-center">{eyebrow}</EyebrowBadge>
      <h2 className="m-0 text-[32px] leading-[1.05] font-semibold tracking-[-0.04em] text-foreground sm:text-[44px]">
        {title}
      </h2>
      {children && (
        <p className="m-0 mt-4 text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">{children}</p>
      )}
    </div>
  );
}
