import { useCallback, useSyncExternalStore } from "react";

export const preferenceKeys = {
  showTransliteration: "ir:v1:showTransliteration",
  showTranslation: "ir:v1:showTranslation",
} as const;

const changeEvent = "ir:preference-change";

function readBoolean(key: string, fallback: boolean): boolean {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return typeof value === "boolean" ? value : fallback;
  } catch {
    return fallback;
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

/** A boolean preference persisted as JSON in localStorage. */
export function useBooleanPreference(
  key: string,
  fallback = true,
): [boolean, (value: boolean) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => readBoolean(key, fallback),
    () => fallback,
  );

  const setValue = useCallback(
    (next: boolean) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage can be unavailable (e.g. private mode); keep the default.
      }
      window.dispatchEvent(new Event(changeEvent));
    },
    [key],
  );

  return [value, setValue];
}
