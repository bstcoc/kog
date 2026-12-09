import type { ReactNode } from "react";
import { AppLink } from "./app-link";

type FooterLinkProps = {
  to: string;
  children: ReactNode;
  external?: boolean;
};

const FOOTER_LINK_CLASS =
  "landing-link inline-flex items-center gap-1.5 text-muted-foreground no-underline hover:text-foreground";

export function FooterLink({ to, children, external = false }: FooterLinkProps) {
  return (
    <li>
      {external ? (
        <a href={to} className={FOOTER_LINK_CLASS}>
          {children}
        </a>
      ) : (
        <AppLink to={to} className={FOOTER_LINK_CLASS}>
          {children}
        </AppLink>
      )}
    </li>
  );
}
