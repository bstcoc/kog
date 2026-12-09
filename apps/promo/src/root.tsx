import { Composition } from "remotion";
import { PROMO_DURATION, PromoVideo } from "./promo-video";
import "./styles.css";

export function Root() {
  return (
    <>
      <Composition id="kog-promo" component={PromoVideo} durationInFrames={PROMO_DURATION} fps={60} width={1920} height={1080} />
      <Composition
        id="kog-promo-portrait"
        component={PromoVideo}
        durationInFrames={PROMO_DURATION}
        fps={60}
        width={1080}
        height={1350}
      />
    </>
  );
}
