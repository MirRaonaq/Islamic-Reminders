import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { TabBar } from "./components/Chrome";
import { getCategory, getReminder } from "./content/catalog";
import {
  NavigationContext,
  parseRoute,
  useHash,
  type Navigation,
  type Route,
} from "./router";
import { BrowseScreen } from "./screens/BrowseScreen";
import { CategoryScreen } from "./screens/CategoryScreen";
import { ReminderScreen } from "./screens/ReminderScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { ComingSoonScreen, NotFoundScreen } from "./screens/SimpleScreens";

function Screen({ route }: { route: Route }) {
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
        <ReminderScreen reminder={reminder} />
      ) : (
        <NotFoundScreen />
      );
    }
    case "settings":
      return <SettingsScreen />;
    case "search":
      return (
        <ComingSoonScreen
          title="Search"
          message="Search is coming in a future update. For now, find reminders by moment."
        />
      );
    case "favorites":
      return (
        <ComingSoonScreen
          title="Favorites"
          message="Saving favorites is coming in a future update. For now, find reminders by moment."
        />
      );
    default:
      return <NotFoundScreen />;
  }
}

/**
 * Remembers scroll positions per screen. Returning to the previous screen
 * restores its position; moving forward starts at the top.
 */
function useScrollMemory(hash: string): Navigation {
  const stack = useRef([hash]);
  const positions = useRef(new Map<string, number>());
  const current = useRef(hash);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const save = () => positions.current.set(current.current, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  useLayoutEffect(() => {
    if (current.current === hash) return;
    current.current = hash;

    const visited = stack.current;
    let top = 0;
    if (visited.length > 1 && visited[visited.length - 2] === hash) {
      visited.pop();
      top = positions.current.get(hash) ?? 0;
    } else {
      visited.push(hash);
    }
    window.scrollTo(0, top);
    document
      .querySelector<HTMLElement>("main h1")
      ?.focus({ preventScroll: true });
  }, [hash]);

  return useMemo(
    () => ({
      goBack(target) {
        const visited = stack.current;
        if (visited.length > 1 && visited[visited.length - 2] === target) {
          history.back();
        } else {
          window.location.hash = target;
        }
      },
    }),
    [],
  );
}

export function App() {
  const hash = useHash();
  const route = parseRoute(hash);
  const navigation = useScrollMemory(hash);

  return (
    <NavigationContext value={navigation}>
      <div className="flex min-h-dvh flex-col">
        <Screen route={route} />
        <TabBar route={route} />
      </div>
    </NavigationContext>
  );
}
