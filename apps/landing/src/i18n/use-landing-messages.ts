import { useMessages, type Locale } from "@kog/ui";
import { de } from "./messages-de";
import { en, type LandingMessages } from "./messages-en";
import { es } from "./messages-es";
import { fr } from "./messages-fr";
import { ja } from "./messages-ja";

export const LANDING_MESSAGES: Record<Locale, LandingMessages> = { en, fr, es, de, ja };

export function useLandingMessages(): LandingMessages {
  return useMessages(LANDING_MESSAGES);
}
