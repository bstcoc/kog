import { AgentsSection } from "./sections/agents-section";
import { HeroSection } from "./sections/hero-section";
import { InstallSection } from "./sections/install-section";
import { RadarSection } from "./sections/radar-section";
import { SiteFooter } from "./sections/site-footer";
import { SiteHeader } from "./sections/site-header";
import { XraySection } from "./sections/xray-section";
import { useRevealOnScroll } from "./lib/use-reveal-on-scroll";

export function App() {
  useRevealOnScroll();
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <XraySection />
        <RadarSection />
        <AgentsSection />
        <InstallSection />
      </main>
      <SiteFooter />
    </>
  );
}
