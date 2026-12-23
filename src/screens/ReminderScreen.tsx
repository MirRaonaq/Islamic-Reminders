import { useState, type ReactNode } from "react";
import { Page, TopBar, type Back } from "../components/Chrome";
import { ExternalIcon, StarIcon } from "../components/Icons";
import {
  getCategory,
  phaseLabel,
  type Reminder,
  type Source,
} from "../content/catalog";
import { useFavorites } from "../favorites";
import { preferenceKeys, useBooleanPreference } from "../preferences";
import { href } from "../router";

function Section({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-7">
      <h2
        id={id}
        className="mb-1.5 text-footnote font-semibold tracking-wide text-secondary uppercase"
      >
        {label}
      </h2>
      {children}
    </section>
  );
}

function ToggleChip({
  pressed,
  onToggle,
  children,
}: {
  pressed: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-footnote font-medium active:opacity-70 motion-safe:transition-colors ${
        pressed
          ? "border-accent bg-accent/15 text-ink"
          : "border-control-off text-ink"
      }`}
    >
      <span aria-hidden="true" className="text-accent">
        {pressed ? "✓" : "+"}
      </span>
      {children}
    </button>
  );
}

function Citation({ source }: { source: Source }) {
  const citation = `${source.collection} ${source.reference}`;
  const host = new URL(source.url).hostname;
  return (
    <li className="py-1">
      <p className="text-citation font-medium text-ink">
        <bdi>{citation}</bdi>
        {source.grade && (
          <span className="block font-normal text-secondary">
            Grade: <bdi>{source.grade}</bdi>
          </span>
        )}
      </p>
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        className="-ms-1 inline-flex min-h-11 items-center gap-1 rounded-md px-1 text-citation text-accent underline decoration-accent/40 underline-offset-4"
      >
        Open on {host}
        <span className="sr-only"> ({citation})</span>
        <ExternalIcon className="size-4" />
      </a>
    </li>
  );
}

function repeatLabel(reminder: Reminder, times: number) {
  const verb = reminder.arabic ? "Say" : "Repeat";
  return times === 1 ? `${verb} once` : `${verb} ${times} times`;
}

function FavoriteButton({ reminder }: { reminder: Reminder }) {
  const { isFavorite, setFavorite } = useFavorites();
  const [announcement, setAnnouncement] = useState("");
  const saved = isFavorite(reminder.id);

  function toggle() {
    setFavorite(reminder.id, !saved);
    setAnnouncement(saved ? "Removed from Favorites" : "Added to Favorites");
  }

  return (
    <>
      <button
        type="button"
        aria-pressed={saved}
        aria-label="Favorite"
        onClick={toggle}
        className="-me-2 inline-flex size-11 items-center justify-center rounded-lg text-accent active:opacity-60 motion-safe:transition-opacity"
      >
        <StarIcon className="size-6" filled={saved} />
      </button>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </>
  );
}

export function ReminderScreen({
  reminder,
  back: backOverride,
}: {
  reminder: Reminder;
  /** Where Back goes when the reminder was opened from Search or Favorites. */
  back?: Back;
}) {
  const category = getCategory(reminder.categoryId);
  const [showTransliteration, setShowTransliteration] = useBooleanPreference(
    preferenceKeys.showTransliteration,
  );
  const [showTranslation, setShowTranslation] = useBooleanPreference(
    preferenceKeys.showTranslation,
  );

  const back =
    backOverride ??
    (category
      ? { to: href.category(category.id), label: category.title }
      : { to: href.browse(), label: "Browse" });
  const eyebrow = [
    category?.title,
    reminder.phase && phaseLabel[reminder.phase],
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <TopBar
        back={back}
        trailing={<FavoriteButton key={reminder.id} reminder={reminder} />}
      />
      <Page title={reminder.title} eyebrow={eyebrow || undefined} size="detail">
        <article>
          {reminder.arabic && (
            <>
              <p
                lang="ar"
                dir="rtl"
                className="mt-6 text-start text-arabic text-ink"
              >
                {reminder.arabic}
              </p>
              {showTransliteration && reminder.transliteration && (
                <Section id="transliteration-heading" label="Transliteration">
                  <p className="text-body">{reminder.transliteration}</p>
                </Section>
              )}
              {showTranslation && reminder.translation && (
                <Section id="translation-heading" label="Translation">
                  <p className="text-body">{reminder.translation}</p>
                </Section>
              )}
              <div
                role="group"
                aria-label="Show alongside the Arabic"
                className="mt-6 flex flex-wrap gap-2"
              >
                <ToggleChip
                  pressed={showTransliteration}
                  onToggle={() => setShowTransliteration(!showTransliteration)}
                >
                  Transliteration
                </ToggleChip>
                <ToggleChip
                  pressed={showTranslation}
                  onToggle={() => setShowTranslation(!showTranslation)}
                >
                  Translation
                </ToggleChip>
              </div>
            </>
          )}

          {reminder.etiquette && (
            <Section id="etiquette-heading" label="Etiquette">
              <ol className="list-decimal space-y-2 ps-6 marker:font-semibold marker:text-secondary">
                {reminder.etiquette.map((step, index) => (
                  <li key={index} className="ps-1">
                    {step}
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {reminder.notes && (
            <Section id="notes-heading" label="Note">
              <p>{reminder.notes}</p>
            </Section>
          )}

          <Section id="source-heading" label="Source">
            <ul>
              {reminder.sources.map((source) => (
                <Citation key={source.url} source={source} />
              ))}
            </ul>
          </Section>

          {reminder.repeat !== undefined && (
            <p className="mt-7 border-t border-separator pt-4 font-semibold">
              {repeatLabel(reminder, reminder.repeat)}
            </p>
          )}
        </article>
      </Page>
    </>
  );
}
