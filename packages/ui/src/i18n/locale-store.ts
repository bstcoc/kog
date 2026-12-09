import { useEffect, useSyncExternalStore } from "react";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, resolveLocale, type Locale } from "./locales";

type LocaleStorage = Pick<Storage, "getItem" | "setItem">;

const listeners = new Set<() => void>();
let current: Locale | undefined;

function browserStorage(): LocaleStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readLocale(storage: LocaleStorage | null, preferredLanguages: readonly string[]): Locale {
  try {
    return resolveLocale(storage?.getItem(LOCALE_STORAGE_KEY) ?? null, preferredLanguages);
  } catch {
    return resolveLocale(null, preferredLanguages);
  }
}

export function writeLocale(storage: LocaleStorage | null, locale: Locale): boolean {
  try {
    storage?.setItem(LOCALE_STORAGE_KEY, locale);
    return storage !== null;
  } catch {
    return false;
  }
}

function getLocale(): Locale {
  current ??= readLocale(browserStorage(), navigator.languages);
  return current;
}

function setLocale(locale: Locale): void {
  current = locale;
  writeLocale(browserStorage(), locale);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLocale(): [Locale, (locale: Locale) => void] {
  const locale = useSyncExternalStore(subscribe, getLocale, () => DEFAULT_LOCALE);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return [locale, setLocale];
}

export function useMessages<Messages>(catalog: Record<Locale, Messages>): Messages {
  const [locale] = useLocale();
  return catalog[locale];
}
