import type { ReactNode } from "react";
import { appearances, useAppearance, type Appearance } from "../appearance";
import { Page, SwitchRow, TopBar } from "../components/Chrome";
import { preferenceKeys, useBooleanPreference } from "../preferences";
import { href } from "../router";

function Group({
  id,
  title,
  footer,
  children,
}: {
  id: string;
  title: string;
  footer?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-7">
      <h2
        id={id}
        className="mb-1.5 px-4 text-footnote font-semibold tracking-wide text-secondary uppercase"
      >
        {title}
      </h2>
      <div className="divide-y divide-separator overflow-hidden rounded-2xl bg-surface shadow-[0_0_0_1px_var(--app-separator)]">
        {children}
      </div>
      {footer && (
        <p className="mt-1.5 px-4 text-footnote text-secondary">{footer}</p>
      )}
    </section>
  );
}

const appearanceLabel: Record<Appearance, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

/** iOS-style segmented control built on native radio buttons. */
function AppearancePicker() {
  const [appearance, setAppearance] = useAppearance();

  return (
    <div className="p-3">
      <div
        role="radiogroup"
        aria-labelledby="appearance-heading"
        className="flex flex-wrap gap-0.5 rounded-xl bg-fill p-0.5"
      >
        {appearances.map((option) => (
          <label
            key={option}
            className="relative flex min-h-11 min-w-11 flex-auto cursor-pointer items-center justify-center rounded-[0.625rem] px-2 text-footnote font-medium text-ink has-checked:bg-fill-selected has-checked:font-semibold has-checked:shadow-[0_1px_3px_rgb(0_0_0/0.18),0_0_0_0.5px_rgb(0_0_0/0.06)] has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-accent motion-safe:transition-colors"
          >
            <input
              type="radio"
              name="appearance"
              value={option}
              checked={appearance === option}
              onChange={() => setAppearance(option)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {appearanceLabel[option]}
          </label>
        ))}
      </div>
    </div>
  );
}

export function SettingsScreen() {
  const [showTransliteration, setShowTransliteration] = useBooleanPreference(
    preferenceKeys.showTransliteration,
  );
  const [showTranslation, setShowTranslation] = useBooleanPreference(
    preferenceKeys.showTranslation,
  );

  return (
    <>
      <TopBar back={{ to: href.browse(), label: "Browse" }} />
      <Page title="Settings">
        <Group
          id="reading-heading"
          title="Reading"
          footer="Arabic is always shown. Your settings and favorites are saved on this device."
        >
          <SwitchRow
            label="Show transliteration"
            checked={showTransliteration}
            onChange={setShowTransliteration}
          />
          <SwitchRow
            label="Show translation"
            checked={showTranslation}
            onChange={setShowTranslation}
          />
        </Group>
        <Group
          id="appearance-heading"
          title="Appearance"
          footer="System matches your iPhone’s Light or Dark setting."
        >
          <AppearancePicker />
        </Group>
        <Group id="about-heading" title="About">
          <p className="px-4 py-3">
            Every reminder cites its hadith source, with a link to the report on
            sunnah.com. All text, including sources, is stored in the app and
            works offline.
          </p>
        </Group>
      </Page>
    </>
  );
}
