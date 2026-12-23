import { useCallback, useMemo } from "react";
import { catalogOrder, type Reminder } from "./content/catalog";
import {
  preferenceKeys,
  readStored,
  useStoredValue,
  writeStored,
} from "./preferences";

const key = preferenceKeys.favorites;

/** Stored favorite IDs; anything that is not a list of strings is ignored. */
function decodeIds(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(value.filter((id): id is string => typeof id === "string")),
  ];
}

export function useFavorites() {
  const ids = useStoredValue(key, decodeIds);

  // Unknown IDs (e.g. a renamed reminder) are kept in storage but not shown.
  const favorites: readonly Reminder[] = useMemo(() => {
    const saved = new Set(ids);
    return catalogOrder.filter((reminder) => saved.has(reminder.id));
  }, [ids]);

  const isFavorite = useCallback((id: string) => ids.includes(id), [ids]);

  const setFavorite = useCallback((id: string, favorite: boolean) => {
    const current = readStored(key, decodeIds).filter((item) => item !== id);
    writeStored(key, favorite ? [...current, id] : current);
  }, []);

  return { favorites, isFavorite, setFavorite };
}
