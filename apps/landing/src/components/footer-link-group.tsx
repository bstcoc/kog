import type { ReactNode } from "react";

type FooterLinkGroupProps = {
  title: string;
  children: ReactNode;
};

export function FooterLinkGroup({ title, children }: FooterLinkGroupProps) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-[13px] font-medium text-foreground">{title}</span>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[13px]">{children}</ul>
    </div>
  );
}
