import { useRevealOnScroll } from "../lib/use-reveal-on-scroll";
import { AgentsSection } from "./agents-section";
import { HeroSection } from "./hero-section";
import { InstallSection } from "./install-section";
import { RadarSection } from "./radar-section";
import { XraySection } from "./xray-section";

export function HomePage() {
  useRevealOnScroll();
  return (
    <>
      <HeroSection />
      <XraySection />
      <RadarSection />
      <AgentsSection />
      <InstallSection />
    </>
  );
}
