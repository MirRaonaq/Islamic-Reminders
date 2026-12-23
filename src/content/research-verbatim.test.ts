// @vitest-environment node

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { reminderSchema, type Reminder } from "./schema";

const contentDir = new URL("../../content/", import.meta.url);
const remindersDir = new URL("reminders/", contentDir);
const researchDoc = new URL(
  "../../docs/sunni-reminders-research.md",
  import.meta.url,
);

const recitationFields = ["arabic", "transliteration", "translation"] as const;
type RecitationField = (typeof recitationFields)[number];
const fieldLabels: Record<RecitationField, string> = {
  arabic: "Arabic",
  transliteration: "Transliteration",
  translation: "Translation",
};

const collectionSlugs: Record<string, string> = {
  bukhari: "Sahih al-Bukhari",
  muslim: "Sahih Muslim",
  abudawud: "Sunan Abi Dawud",
  tirmidhi: "Jami' at-Tirmidhi",
};

// Whitespace and a trailing period are formatting, not wording. Arabic
// diacritics and all other characters must match exactly.
function normalize(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.$/, "");
}

const doc = readFileSync(researchDoc, "utf8").replace(/\r\n?/g, "\n");

// Collects every `- **Label:** value` bullet from the research doc.
function researchValues(label: string): Set<string> {
  const pattern = new RegExp(`^- \\*\\*${label}:\\*\\* (.+)$`, "gm");
  return new Set(
    Array.from(doc.matchAll(pattern), ([, value]) => normalize(value)),
  );
}

// Collects `- **Label:**` bullets written as numbered lists of bold phrases,
// e.g. the sneezing exchange, as ordered phrase lists.
function researchListValues(label: string): string[][] {
  const pattern = new RegExp(
    `^- \\*\\*${label}:\\*\\*[ \\t]*\\n((?:[ \\t]+\\d+\\. .+\\n?)+)`,
    "gm",
  );
  return Array.from(doc.matchAll(pattern), ([, list]) =>
    Array.from(list.matchAll(/\*\*(.+?)\*\*/g), ([, phrase]) =>
      normalize(phrase),
    ),
  );
}

// Formatting-only exceptions: these fields join a numbered research list
// into one line. Each joined phrase must still match the list exactly.
const joinedListAllowlist: Record<
  string,
  { label: string; separator: string }
> = {
  "sneezing-exchange.arabic": { label: "Arabic", separator: "؛ " },
};

const researchByField = Object.fromEntries(
  recitationFields.map((field) => [field, researchValues(fieldLabels[field])]),
) as Record<RecitationField, Set<string>>;
const researchGrades = [...researchValues("Grade")];
const researchUrls = new Set(
  Array.from(
    doc.matchAll(/\]\((https:\/\/(?:sunnah\.com|quran\.com)\/[^)\s]+)\)/g),
    ([, url]) => url,
  ),
);

const reminders: Reminder[] = readdirSync(remindersDir)
  .filter((name) => name.endsWith(".json"))
  .sort()
  .flatMap((file) =>
    reminderSchema
      .array()
      .parse(JSON.parse(readFileSync(new URL(file, remindersDir), "utf8"))),
  );

test("research doc exposes labeled recitation fields to compare against", () => {
  for (const field of recitationFields) {
    expect(
      researchByField[field].size,
      `${fieldLabels[field]} bullets`,
    ).toBeGreaterThan(0);
  }
  expect(researchGrades.length, "Grade bullets").toBeGreaterThan(0);
});

describe.each(reminders.map((reminder) => [reminder.id, reminder] as const))(
  "reminder %s matches docs/sunni-reminders-research.md",
  (id, reminder) => {
    test.each(
      recitationFields.filter((field) => reminder[field] !== undefined),
    )("%s is verbatim from a research bullet of the same field", (field) => {
      const value = normalize(reminder[field] ?? "");
      const joined = joinedListAllowlist[`${id}.${field}`];
      if (joined) {
        const phrases = value.split(joined.separator);
        expect(
          researchListValues(joined.label),
          `${id}.${field} phrases must match a numbered "- **${joined.label}:**" list in the research doc`,
        ).toContainEqual(phrases);
        return;
      }
      expect(
        researchByField[field].has(value),
        `${id}.${field} is not verbatim from any "- **${fieldLabels[field]}:**" bullet in the research doc: "${value}"`,
      ).toBe(true);
    });

    test.each(
      reminder.sources.map((source, index) => [index, source] as const),
    )(
      "sources[%i] is cited in the research doc and internally consistent",
      (index, { collection, reference, url, grade }) => {
        const location = `${id}.sources[${index}]`;
        expect(
          researchUrls.has(url),
          `${location}.url ${url} is not linked in the research doc`,
        ).toBe(true);

        const quranReference =
          /^https:\/\/quran\.com\/([1-9]\d*)\/([1-9]\d*)$/.exec(url);
        if (quranReference) {
          expect(collection).toBe("Qur'an");
          expect(reference).toBe(`${quranReference[1]}:${quranReference[2]}`);
          expect(grade).toBeUndefined();
          return;
        }

        const [, slug, number] =
          /^https:\/\/sunnah\.com\/([a-z][a-z0-9-]*):(.+)$/.exec(url) ?? [];
        expect(
          reference,
          `${location}.reference must match the report number in ${url}`,
        ).toBe(number);
        expect(
          collection,
          `${location}.collection must match the collection in ${url}`,
        ).toBe(collectionSlugs[slug]);

        if (grade !== undefined) {
          const normalizedGrade = normalize(grade);
          expect(
            researchGrades.some((line) => line.includes(normalizedGrade)),
            `${location}.grade "${grade}" does not appear in any "- **Grade:**" bullet`,
          ).toBe(true);
        }
      },
    );
  },
);
