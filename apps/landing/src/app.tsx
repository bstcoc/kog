import { KogThemeProvider } from "@kog/ui";
import { AgentsSection } from "./sections/agents-section";
import { HeroSection } from "./sections/hero-section";
import { InstallSection } from "./sections/install-section";
import { RadarSection } from "./sections/radar-section";
import { SiteFooter } from "./sections/site-footer";
import { SiteHeader } from "./sections/site-header";
import { XraySection } from "./sections/xray-section";
import { useEffect } from "react";
import { useLandingMessages } from "./i18n/use-landing-messages";
import { useRevealOnScroll } from "./lib/use-reveal-on-scroll";

export function App() {
  useRevealOnScroll();
  const { title } = useLandingMessages();
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <KogThemeProvider>
      <SiteHeader />
      <main>
        <HeroSection />
        <XraySection />
        <RadarSection />
        <AgentsSection />
        <InstallSection />
      </main>
      <SiteFooter />
    </KogThemeProvider>
  );
}
