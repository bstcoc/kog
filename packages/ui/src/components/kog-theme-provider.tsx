import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ReactNode } from "react";

type KogThemeProviderProps = {
  children: ReactNode;
};

export function KogThemeProvider({ children }: KogThemeProviderProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={350} skipDelayDuration={300}>
      <div className="min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary/15">
        {children}
      </div>
    </TooltipPrimitive.Provider>
  );
}
