// @vitest-environment node

import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { categorySchema, reminderSchema, sourceSchema } from "./schema";

const contentDir = new URL("../../content/", import.meta.url);
const remindersDir = new URL("reminders/", contentDir);
const categoriesSchema = categorySchema.array();
const remindersSchema = reminderSchema.array();

function readContent<T>(url: URL, schema: { parse(input: unknown): T }): T {
  try {
    return schema.parse(JSON.parse(readFileSync(url, "utf8")));
  } catch (cause) {
    throw new Error(`Invalid content in ${url.pathname}`, { cause });
  }
}

test("canonical category and reminder files form a complete, unique catalog", () => {
  const categories = readContent(
    new URL("categories.json", contentDir),
    categoriesSchema,
  );
  const categoryIds = categories.map(({ id }) => id);
  expect(new Set(categoryIds).size, "unique category IDs").toBe(
    categories.length,
  );
  expect(categoryIds).toEqual(
    expect.arrayContaining(["bathroom", "leaving-home"]),
  );

  const files = readdirSync(remindersDir)
    .filter((name) => name.endsWith(".json"))
    .sort();
  const fileCategoryIds = files.map((name) => name.slice(0, -".json".length));
  expect(fileCategoryIds).toEqual([...categoryIds].sort());

  const reminderLocations = new Map<string, string>();
  for (const file of files) {
    const categoryId = file.slice(0, -".json".length);
    const reminders = readContent(new URL(file, remindersDir), remindersSchema);
    expect(reminders.length, `${file} must contain reminders`).toBeGreaterThan(
      0,
    );

    for (const [recordIndex, reminder] of reminders.entries()) {
      const location = `${file}[${recordIndex}]`;
      expect(reminder.categoryId, location).toBe(categoryId);
      const firstLocation = reminderLocations.get(reminder.id);
      expect(
        firstLocation,
        `Duplicate reminder ID "${reminder.id}" at ${location}; first occurrence: ${firstLocation}`,
      ).toBeUndefined();
      reminderLocations.set(reminder.id, location);
    }
  }
});

test("category orders are unique and contiguous from 1", () => {
  const categories = readContent(
    new URL("categories.json", contentDir),
    categoriesSchema,
  );
  const orders = categories.map(({ order }) => order).sort((a, b) => a - b);
  expect(orders, "category orders").toEqual(
    categories.map((_, index) => index + 1),
  );
});

test("categories cover spec §4 in its order", () => {
  const categories = readContent(
    new URL("categories.json", contentDir),
    categoriesSchema,
  );
  const ordered = [...categories]
    .sort((a, b) => a.order - b.order)
    .map(({ id, order }) => ({ id, order }));
  expect(ordered).toEqual(
    [
      "waking-up",
      "bathroom",
      "wudu",
      "getting-dressed",
      "leaving-home",
      "entering-home",
      "masjid",
      "eating-drinking",
      "sleeping",
      "traveling",
      "sneezing",
      "distress",
      "rain",
    ].map((id, index) => ({ id, order: index + 1 })),
  );
});

test("accepts Qur'an verse citations without a hadith grade", () => {
  expect(
    sourceSchema.safeParse({
      collection: "Qur'an",
      reference: "24:61",
      url: "https://quran.com/24/61",
    }).success,
  ).toBe(true);
});

test.each([
  {
    description: "a malformed source URL",
    field: "url",
    value: "not-a-url",
  },
  {
    description: "a URL outside the supported source hosts",
    field: "url",
    value: "https://example.invalid/report",
  },
  {
    description: "a missing grade for a non-exempt source",
    field: "grade",
    value: undefined,
  },
])("rejects $description", ({ field, value }) => {
  const leavingHome = readContent(
    new URL("leaving-home.json", remindersDir),
    remindersSchema,
  );
  const [fixture] = leavingHome.flatMap((reminder) =>
    reminder.sources
      .filter(
        ({ collection, grade }) =>
          grade &&
          collection !== "Sahih al-Bukhari" &&
          collection !== "Sahih Muslim",
      )
      .map((source) => ({ ...reminder, sources: [source] })),
  );
  if (!fixture) {
    throw new Error("Expected a graded non-exempt source in leaving-home.json");
  }

  expect(reminderSchema.safeParse(fixture).success).toBe(true);
  const result = reminderSchema.safeParse({
    ...fixture,
    sources: [{ ...fixture.sources[0], [field]: value }],
  });
  expect(result.success).toBe(false);
  expect(result.error?.issues).toContainEqual(
    expect.objectContaining({ path: ["sources", 0, field] }),
  );
});
