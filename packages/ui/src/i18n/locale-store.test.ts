import { beforeAll, describe, expect, test } from "bun:test";
import { browserLanguages, getLocale, readLocale, setLocale, subscribe, writeLocale } from "./locale-store";
import { LOCALE_STORAGE_KEY, resolveLocale } from "./locales";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

const brokenStorage = {
  getItem: (): string | null => {
    throw new Error("SecurityError");
  },
  setItem: (): void => {
    throw new Error("QuotaExceededError");
  },
};

describe("resolveLocale", () => {
  test("prefers a valid stored locale over browser languages", () => {
    expect(resolveLocale("ja", ["fr-FR", "en"])).toBe("ja");
  });

  test("ignores an unsupported stored value", () => {
    expect(resolveLocale("pt", ["de-AT"])).toBe("de");
  });

  test("matches the first supported base language, case-insensitively", () => {
    expect(resolveLocale(null, ["pt-BR", "ES-mx", "fr"])).toBe("es");
  });

  test("falls back to English", () => {
    expect(resolveLocale(null, ["zh-CN", "ko"])).toBe("en");
    expect(resolveLocale(null, [])).toBe("en");
  });
});

describe("locale persistence", () => {
  test("round-trips a locale through storage", () => {
    const storage = memoryStorage();
    expect(writeLocale(storage, "fr")).toBe(true);
    expect(storage.values.get(LOCALE_STORAGE_KEY)).toBe("fr");
    expect(readLocale(storage, ["en-US"])).toBe("fr");
  });

  test("detects from browser languages when nothing is stored", () => {
    expect(readLocale(memoryStorage(), ["ja-JP", "en"])).toBe("ja");
  });

  test("survives storage that throws or is unavailable", () => {
    expect(readLocale(brokenStorage, ["de-DE"])).toBe("de");
    expect(writeLocale(brokenStorage, "de")).toBe(false);
    expect(readLocale(null, ["es"])).toBe("es");
    expect(writeLocale(null, "es")).toBe(false);
  });
});

describe("browser locale store", () => {
  const storage = memoryStorage();
  const storageListeners = new Set<(event: StorageEvent) => void>();
  const html = { lang: "" };

  beforeAll(() => {
    Object.assign(globalThis, {
      window: {
        localStorage: storage,
        addEventListener: (_type: string, listener: (event: StorageEvent) => void) => storageListeners.add(listener),
        removeEventListener: (_type: string, listener: (event: StorageEvent) => void) =>
          storageListeners.delete(listener),
      },
      document: { documentElement: html },
    });
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { languages: [], language: "de-CH" },
    });
  });

  test("browserLanguages falls back to navigator.language when languages is empty", () => {
    expect(browserLanguages()).toEqual(["de-CH"]);
    expect(getLocale()).toBe("de");
  });

  test("setLocale persists, updates the document lang, and notifies subscribers", () => {
    const seen: string[] = [];
    const unsubscribe = subscribe(() => seen.push(getLocale()));
    setLocale("ja");
    expect(storage.values.get(LOCALE_STORAGE_KEY)).toBe("ja");
    expect(html.lang).toBe("ja");
    expect(seen).toEqual(["ja"]);
    unsubscribe();
    setLocale("fr");
    expect(seen).toEqual(["ja"]);
  });

  test("syncs a locale changed in another tab and detaches with the last subscriber", () => {
    const seen: string[] = [];
    const unsubscribe = subscribe(() => seen.push(getLocale()));
    expect(storageListeners.size).toBe(1);
    for (const listener of storageListeners) {
      listener({ key: "unrelated", newValue: "es" } as StorageEvent);
      listener({ key: LOCALE_STORAGE_KEY, newValue: "es" } as StorageEvent);
    }
    expect(seen).toEqual(["es"]);
    expect(html.lang).toBe("es");
    unsubscribe();
    expect(storageListeners.size).toBe(0);
  });
});
