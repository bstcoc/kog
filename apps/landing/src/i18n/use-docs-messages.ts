import { useMessages, type Locale } from "@kog/ui";
import { docsDe } from "./docs-de";
import { docsEn } from "./docs-en";
import { docsEs } from "./docs-es";
import { docsFr } from "./docs-fr";
import { docsJa } from "./docs-ja";
import type { DocsMessages } from "./docs-types";

export const DOCS_MESSAGES: Record<Locale, DocsMessages> = {
  en: docsEn,
  fr: docsFr,
  es: docsEs,
  de: docsDe,
  ja: docsJa,
};

export function useDocsMessages(): DocsMessages {
  return useMessages(DOCS_MESSAGES);
}
