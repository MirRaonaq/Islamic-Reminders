import { z } from "zod";
import {
  categorySchema,
  reminderSchema,
  type Category,
  type Reminder,
} from "./schema";

const categoryFiles = import.meta.glob<unknown>("/content/categories.json", {
  eager: true,
  import: "default",
});
const reminderFiles = import.meta.glob<unknown>("/content/reminders/*.json", {
  eager: true,
  import: "default",
});

function parseFile<T>(schema: z.ZodType<T>, file: string, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(
      `Invalid content in ${file}:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

const phaseRank: Record<NonNullable<Reminder["phase"]>, number> = {
  before: 0,
  during: 1,
  after: 2,
};

// Reminders without a phase sit with "during", between before and after.
const rankOf = (reminder: Reminder) =>
  reminder.phase ? phaseRank[reminder.phase] : phaseRank.during;

export const categories: readonly Category[] = Object.entries(categoryFiles)
  .flatMap(([file, data]) => parseFile(categorySchema.array(), file, data))
  .sort((a, b) => a.order - b.order);

export const reminders: readonly Reminder[] = Object.entries(reminderFiles)
  .flatMap(([file, data]) => parseFile(reminderSchema.array(), file, data))
  .sort((a, b) => rankOf(a) - rankOf(b) || a.order - b.order);

const categoryById = new Map(categories.map((c) => [c.id, c]));
const reminderById = new Map(reminders.map((r) => [r.id, r]));
const remindersByCategory = new Map<string, Reminder[]>();
for (const reminder of reminders) {
  const list = remindersByCategory.get(reminder.categoryId) ?? [];
  list.push(reminder);
  remindersByCategory.set(reminder.categoryId, list);
}

/** Every reminder, grouped by category order (the order users browse in). */
export const catalogOrder: readonly Reminder[] = categories.flatMap(
  (category) => remindersByCategory.get(category.id) ?? [],
);

export function getCategory(id: string): Category | undefined {
  return categoryById.get(id);
}

export function getReminder(id: string): Reminder | undefined {
  return reminderById.get(id);
}

export function getReminders(categoryId: string): readonly Reminder[] {
  return remindersByCategory.get(categoryId) ?? [];
}

export function reminderCount(categoryId: string): number {
  return getReminders(categoryId).length;
}

export const countLabel = (count: number) =>
  `${count} ${count === 1 ? "reminder" : "reminders"}`;

export const phaseLabel: Record<NonNullable<Reminder["phase"]>, string> = {
  before: "Before",
  during: "During",
  after: "After",
};

/** "Bathroom · Before" — where a reminder lives, for lists outside Browse. */
export function placeLabel(reminder: Reminder) {
  return [
    getCategory(reminder.categoryId)?.title,
    reminder.phase && phaseLabel[reminder.phase],
  ]
    .filter(Boolean)
    .join(" · ");
}

export type { Category, Reminder, Source } from "./schema";
