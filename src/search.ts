import { catalogOrder, getCategory, type Reminder } from "./content/catalog";

/**
 * Folds text for matching only; displayed text is never changed. Removes
 * combining marks (Latin diacritics and Arabic harakat), apostrophes used
 * for ʿayn/hamza, and tatweel, then lowercases and collapses punctuation.
 */
export function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/ٱ/g, "ا")
    .replace(/\p{M}/gu, "")
    .replace(/[\u0640'’‘ʿʾ`]/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

type Entry = {
  reminder: Reminder;
  title: string;
  heading: string;
  text: string;
  compact: string;
};

const index: Entry[] = catalogOrder.map((reminder) => {
  const title = normalize(reminder.title);
  const category = normalize(getCategory(reminder.categoryId)?.title ?? "");
  const fields = [
    title,
    category,
    ...[
      reminder.translation,
      reminder.transliteration,
      reminder.arabic,
      ...(reminder.etiquette ?? []),
    ].map((field) => normalize(field ?? "")),
  ];
  return {
    reminder,
    title,
    heading: `${title} ${category}`,
    text: fields.join(" | "),
    // Lets "bismillah" match "bismi llah"-style spacing.
    compact: fields.map((field) => field.replace(/ /g, "")).join("|"),
  };
});

const hasAll = (haystack: string, tokens: string[]) =>
  tokens.every((token) => haystack.includes(token));

/**
 * Every word must appear somewhere. Title matches come first, then category
 * matches, then matches in the text; ties keep catalog order.
 */
export function searchReminders(query: string): Reminder[] {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return [];

  return index
    .filter(({ text, compact }) =>
      tokens.every((token) => text.includes(token) || compact.includes(token)),
    )
    .map((entry, order) => ({
      entry,
      order,
      tier: hasAll(entry.title, tokens)
        ? 0
        : hasAll(entry.heading, tokens)
          ? 1
          : 2,
    }))
    .sort((a, b) => a.tier - b.tier || a.order - b.order)
    .map(({ entry }) => entry.reminder);
}
