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

export function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  if (navigator.languages?.length) return navigator.languages;
  return navigator.language ? [navigator.language] : [];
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

export function getLocale(): Locale {
  current ??= readLocale(browserStorage(), browserLanguages());
  return current;
}

function applyLocale(locale: Locale): void {
  current = locale;
  if (typeof document !== "undefined") document.documentElement.lang = locale;
  for (const listener of listeners) listener();
}

export function setLocale(locale: Locale): void {
  writeLocale(browserStorage(), locale);
  applyLocale(locale);
}

function onStorage(event: StorageEvent): void {
  if (event.key !== LOCALE_STORAGE_KEY) return;
  applyLocale(resolveLocale(event.newValue, browserLanguages()));
}

export function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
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
