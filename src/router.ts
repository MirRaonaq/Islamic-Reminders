import { createContext, useContext, useSyncExternalStore } from "react";

export type Route =
  | { name: "browse" }
  | { name: "category"; categoryId: string }
  | { name: "reminder"; reminderId: string }
  | { name: "settings" }
  | { name: "search"; query: string }
  | { name: "favorites" }
  | { name: "not-found" };

export const href = {
  browse: () => "#/",
  category: (id: string) => `#/category/${encodeURIComponent(id)}`,
  reminder: (id: string) => `#/reminder/${encodeURIComponent(id)}`,
  settings: () => "#/settings",
  search: (query = "") =>
    query ? `#/search?q=${encodeURIComponent(query)}` : "#/search",
  favorites: () => "#/favorites",
};

/** Normalizes a location hash so "", "#" and "#/" all mean Browse. */
export function routeKey(hash: string): string {
  const path = hash.replace(/^#/, "");
  return `#${path.startsWith("/") ? path : `/${path}`}`;
}

/** The route part of a hash, without its "?query". */
export const routePath = (hash: string) => routeKey(hash).split("?")[0];

export function parseRoute(hash: string): Route {
  const key = routeKey(hash);
  const queryStart = key.indexOf("?");
  const params = new URLSearchParams(
    queryStart === -1 ? "" : key.slice(queryStart + 1),
  );
  const segments = routePath(key).slice(2).split("/").filter(Boolean);
  let decoded: string[];
  try {
    decoded = segments.map(decodeURIComponent);
  } catch {
    return { name: "not-found" };
  }
  const [first, second, ...rest] = decoded;

  if (rest.length > 0) return { name: "not-found" };
  if (first === undefined) return { name: "browse" };
  if (second === undefined) {
    if (first === "settings") return { name: "settings" };
    if (first === "search") {
      return { name: "search", query: params.get("q") ?? "" };
    }
    if (first === "favorites") return { name: "favorites" };
    return { name: "not-found" };
  }
  if (first === "category") return { name: "category", categoryId: second };
  if (first === "reminder") return { name: "reminder", reminderId: second };
  return { name: "not-found" };
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const getHash = () => routeKey(window.location.hash);

/** Current normalized hash, e.g. "#/category/bathroom". */
export function useHash(): string {
  return useSyncExternalStore(subscribe, getHash, () => "#/");
}

/** Replaces the current hash without adding a history entry. */
export function replaceHash(hash: string) {
  if (getHash() === hash) return;
  history.replaceState(history.state, "", hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

type HistoryEntry = {
  from: string;
  origin?: "search" | "favorites";
};

/** Navigation context is attached to each entry, not inferred from the last tab. */
export function readEntry(): HistoryEntry | undefined {
  return (history.state as { reminderNavigation?: HistoryEntry } | null)
    ?.reminderNavigation;
}

export function pushHash(hash: string, entry: HistoryEntry) {
  history.pushState({ reminderNavigation: entry }, "", hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function useHashRoute(): Route {
  return parseRoute(useHash());
}

export type Navigation = {
  /** Returns to `target`, using history when it is the previous screen. */
  goBack: (target: string) => void;
};

export const NavigationContext = createContext<Navigation>({
  goBack: (target) => {
    window.location.hash = target;
  },
});

export const useNavigation = () => useContext(NavigationContext);
