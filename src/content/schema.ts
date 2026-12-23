import { z } from "zod";

const text = z
  .string()
  .refine((value) => value.trim().length > 0, "Must not be blank");
const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Expected a lowercase slug");
const order = z.int().nonnegative();

const reportUrl =
  /^https:\/\/sunnah\.com\/(?:([a-z][a-z0-9-]*):[1-9]\d*[a-z]?|urn\/[1-9]\d*)$/;
const quranVerseUrl = /^https:\/\/quran\.com\/[1-9]\d*\/[1-9]\d*$/;

export const sourceSchema = z
  .strictObject({
    collection: text,
    reference: text,
    url: z
      .string()
      .refine(
        (url) => reportUrl.test(url) || quranVerseUrl.test(url),
        "Expected a canonical HTTPS Sunnah.com report or Quran.com verse URL",
      ),
    grade: text.optional(),
  })
  .refine(
    ({ collection, url }) =>
      (collection === "Qur'an") === quranVerseUrl.test(url),
    {
      path: ["collection"],
      message: "Qur'an sources must use a canonical Quran.com verse URL",
    },
  )
  .refine(
    ({ collection, url, grade }) => {
      if (grade !== undefined || collection === "Qur'an") return true;

      const reportCollection = reportUrl.exec(url)?.[1];
      return (
        (collection === "Sahih al-Bukhari" && reportCollection === "bukhari") ||
        (collection === "Sahih Muslim" && reportCollection === "muslim")
      );
    },
    {
      path: ["grade"],
      message: "Grade is required outside Sahih al-Bukhari and Sahih Muslim",
    },
  );

export const categorySchema = z.strictObject({
  id,
  title: text,
  icon: text,
  order,
});

export const reminderSchema = z
  .strictObject({
    id,
    categoryId: id,
    title: text,
    phase: z.enum(["before", "during", "after"]).optional(),
    arabic: text.optional(),
    transliteration: text.optional(),
    translation: text.optional(),
    etiquette: z.array(text).min(1).optional(),
    repeat: z.int().positive().optional(),
    sources: z.array(sourceSchema).min(1),
    notes: text.optional(),
    order,
  })
  .superRefine(({ arabic, transliteration, translation, etiquette }, ctx) => {
    const recitation = { arabic, transliteration, translation };
    if (Object.values(recitation).some((value) => value !== undefined)) {
      for (const [field, value] of Object.entries(recitation)) {
        if (value === undefined) {
          ctx.addIssue({
            code: "custom",
            path: [field],
            message:
              "A recitation needs Arabic, transliteration, and translation",
          });
        }
      }
    } else if (!etiquette?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["etiquette"],
        message: "An etiquette-only reminder needs at least one step",
      });
    }
  });

export type Source = z.infer<typeof sourceSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Reminder = z.infer<typeof reminderSchema>;
