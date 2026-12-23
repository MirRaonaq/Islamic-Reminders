import { useCallback, useMemo, useSyncExternalStore } from "react";

export const preferenceKeys = {
  showTransliteration: "ir:v1:showTransliteration",
  showTranslation: "ir:v1:showTranslation",
  favorites: "ir:v1:favorites",
  appearance: "ir:v1:appearance",
} as const;

const changeEvent = "ir:preference-change";
const sessionValues = new Map<string, string>();

function readRaw(key: string): string | null {
  const sessionValue = sessionValues.get(key);
  if (sessionValue !== undefined) return sessionValue;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parseJson(raw: string | null): unknown {
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

export function writeStored(key: string, value: unknown) {
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(key, raw);
    sessionValues.delete(key);
  } catch {
    // Keep preferences usable during this visit if storage is unavailable.
    sessionValues.set(key, raw);
  }
  window.dispatchEvent(new Event(changeEvent));
}

/** Reads a JSON value from localStorage, decoding bad data to a fallback. */
export function readStored<T>(key: string, decode: (value: unknown) => T): T {
  return decode(parseJson(readRaw(key)));
}

/**
 * Subscribes to a JSON value in localStorage. The raw string is the store
 * snapshot, so decoded arrays and objects stay stable between renders.
 */
export function useStoredValue<T>(
  key: string,
  decode: (value: unknown) => T,
): T {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );
  return useMemo(() => decode(parseJson(raw)), [decode, raw]);
}

const booleanDecoders = new Map<boolean, (value: unknown) => boolean>([
  [true, (value) => (typeof value === "boolean" ? value : true)],
  [false, (value) => (typeof value === "boolean" ? value : false)],
]);

/** A boolean preference persisted as JSON in localStorage. */
export function useBooleanPreference(
  key: string,
  fallback = true,
): [boolean, (value: boolean) => void] {
  const value = useStoredValue(key, booleanDecoders.get(fallback)!);
  const setValue = useCallback(
    (next: boolean) => writeStored(key, next),
    [key],
  );
  return [value, setValue];
}
