import type { ReactNode } from "react";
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
          footer="Arabic is always shown. These choices are saved on this device."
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
