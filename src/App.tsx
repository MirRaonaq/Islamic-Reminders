import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { applyAppearance, useAppearance } from "./appearance";
import { TabBar, type Back, type Section } from "./components/Chrome";
import { getCategory, getReminder } from "./content/catalog";
import {
  href,
  NavigationContext,
  parseRoute,
  pushHash,
  readEntry,
  routePath,
  useHash,
  type Navigation,
  type Route,
} from "./router";
import { BrowseScreen } from "./screens/BrowseScreen";
import { CategoryScreen } from "./screens/CategoryScreen";
import { FavoritesScreen } from "./screens/FavoritesScreen";
import { ReminderScreen } from "./screens/ReminderScreen";
import { SearchScreen } from "./screens/SearchScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { NotFoundScreen } from "./screens/SimpleScreens";

function Screen({ route, back }: { route: Route; back?: Back }) {
  switch (route.name) {
    case "browse":
      return <BrowseScreen />;
    case "category": {
      const category = getCategory(route.categoryId);
      return category ? (
        <CategoryScreen category={category} />
      ) : (
        <NotFoundScreen />
      );
    }
    case "reminder": {
      const reminder = getReminder(route.reminderId);
      return reminder ? (
        <ReminderScreen reminder={reminder} back={back} />
      ) : (
        <NotFoundScreen />
      );
    }
    case "settings":
      return <SettingsScreen />;
    case "search":
      return <SearchScreen query={route.query} />;
    case "favorites":
      return <FavoritesScreen />;
    default:
      return <NotFoundScreen />;
  }
}

/**
 * Restores scroll on Back/Forward, while a newly opened screen starts at the
 * top. Search edits replace the current entry without moving scroll or focus.
 */
function useScrollMemory(
  hash: string,
): Navigation & { rememberScroll: () => void } {
  const positions = useRef(new Map<string, number>());
  const current = useRef(hash);
  const restoring = useRef(false);

  const rememberScroll = useMemo(
    () => () => positions.current.set(current.current, window.scrollY),
    [],
  );

  useLayoutEffect(() => {
    const previousRestoration = history.scrollRestoration;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const restore = () => {
      rememberScroll();
      restoring.current = true;
    };
    window.addEventListener("popstate", restore, true);
    return () => {
      window.removeEventListener("popstate", restore, true);
      if ("scrollRestoration" in history) {
        history.scrollRestoration = previousRestoration;
      }
    };
  }, [rememberScroll]);

  useLayoutEffect(() => {
    if (current.current === hash) return;
    const previous = current.current;
    current.current = hash;
    const restore = restoring.current;
    restoring.current = false;
    if (routePath(previous) === routePath(hash) && !restore) return;
    const top = restore ? (positions.current.get(hash) ?? 0) : 0;
    window.scrollTo(0, top);
    const searchInput = restore
      ? null
      : document.querySelector<HTMLElement>("main [data-autofocus]");
    (searchInput ?? document.querySelector<HTMLElement>("main h1"))?.focus({
      preventScroll: true,
    });
  }, [hash]);

  return useMemo(
    () => ({
      goBack(target) {
        if (readEntry()?.from === target) {
          history.back();
        } else if (current.current !== target) {
          rememberScroll();
          restoring.current = true;
          pushHash(target, { from: current.current });
        }
      },
      rememberScroll,
    }),
    [rememberScroll],
  );
}

export function App() {
  const hash = useHash();
  const route = parseRoute(hash);
  const navigation = useScrollMemory(hash);
  const entry = route.name === "reminder" ? readEntry() : undefined;
  const back = entry?.origin
    ? {
        to: entry.from,
        label: entry.origin === "search" ? "Search" : "Favorites",
      }
    : undefined;
  const section: Section =
    route.name === "search" || route.name === "favorites"
      ? route.name
      : (entry?.origin ?? "browse");
  const [search, setSearch] = useState(href.search);
  if (route.name === "search" && search !== hash) setSearch(hash);
  const [appearance] = useAppearance();

  useLayoutEffect(() => applyAppearance(appearance), [appearance]);

  function followLink(event: MouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const link = (event.target as Element).closest("a[href]");
    const to = link?.getAttribute("href");
    if (!to?.startsWith("#/") || link?.hasAttribute("target")) return;
    event.preventDefault();
    if (to === hash) return;

    const origin =
      parseRoute(to).name === "reminder" &&
      (route.name === "search" || route.name === "favorites")
        ? route.name
        : undefined;
    navigation.rememberScroll();
    pushHash(to, { from: hash, origin });
  }

  return (
    <NavigationContext value={navigation}>
      <div className="flex min-h-dvh flex-col" onClick={followLink}>
        <Screen route={route} back={back} />
        <TabBar
          section={section}
          atRoot={route.name === section}
          targets={{
            browse: href.browse(),
            search: route.name === "search" ? hash : search,
            favorites: href.favorites(),
          }}
        />
      </div>
    </NavigationContext>
  );
}
