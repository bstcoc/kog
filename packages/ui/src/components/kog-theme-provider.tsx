import type { ReactNode } from "react";

type KogThemeProviderProps = {
  children: ReactNode;
};

export function KogThemeProvider({ children }: KogThemeProviderProps) {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary/15">
      {children}
    </div>
  );
}
