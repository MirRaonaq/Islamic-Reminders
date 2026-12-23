import { useCallback } from "react";
import { preferenceKeys, useStoredValue, writeStored } from "./preferences";

export const appearances = ["system", "light", "dark"] as const;
export type Appearance = (typeof appearances)[number];

/** Bar colors; keep in sync with --app-canvas and the inline script in index.html. */
const themeColor = { light: "#f7f3eb", dark: "#211e1a" } as const;

export function decodeAppearance(value: unknown): Appearance {
  return appearances.find((item) => item === value) ?? "system";
}

/**
 * Applies the appearance to <html>. CSS reads data-appearance; System keeps
 * following prefers-color-scheme. The theme-color metas tint Safari's bars.
 */
export function applyAppearance(appearance: Appearance) {
  const root = document.documentElement;
  root.dataset.appearance = appearance;
  root.style.colorScheme = appearance === "system" ? "" : appearance;

  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      const scheme =
        appearance === "system"
          ? meta.media.includes("dark")
            ? "dark"
            : "light"
          : appearance;
      meta.content = themeColor[scheme];
    });
}

export function useAppearance(): [Appearance, (value: Appearance) => void] {
  const appearance = useStoredValue(
    preferenceKeys.appearance,
    decodeAppearance,
  );
  const setAppearance = useCallback((next: Appearance) => {
    writeStored(preferenceKeys.appearance, next);
  }, []);
  return [appearance, setAppearance];
}
