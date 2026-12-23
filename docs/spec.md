# Islamic Reminders — Product Spec (Draft v0.1)

## 1. Vision

A simple, fast, offline-friendly web app you add to your iPhone home screen that tells you **what to say and how to do it** at everyday moments — following the Sunnah.

> "I'm about to enter the bathroom — what do I say, and what's the Sunnah way to enter?"

Open the app → tap the moment → see the dua in **Arabic**, **transliteration**, and **English translation**, plus the **etiquette (adab)** steps and the **source**.

## 2. Target user & platform

- **User:** a Muslim who wants quick, reliable guidance for daily-life duas and sunnahs (starting with you).
- **Platform:** Progressive Web App (PWA).
  - Installed on iPhone via Safari → Share → **Add to Home Screen**.
  - Opens full-screen (standalone), has its own icon and splash screen.
  - **Works offline** after the first visit (all content bundled with the app).
- **Hosting:** GitHub Pages (free, deploys from the repo).

## 3. Core concepts

### Category (a "moment" group)
Examples: Bathroom, Leaving Home, Eating, Sleeping.

### Reminder (an entry inside a category)
Each reminder has:

| Field | Example |
|---|---|
| Title | Before entering the bathroom |
| Arabic | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ |
| Transliteration | Allāhumma innī a'ūdhu bika mina al-khubuthi wa al-khabā'ith |
| English translation | O Allah, I seek Your protection from male and female devils. |
| Etiquette / how-to steps | Seek privacy; don't face or turn your back to the qibla; … |
| Source | Sahih al-Bukhari 142 (+ grading where relevant) |
| Repeat count (optional) | e.g. "3×" |
| Notes (optional) | Brief clarification |

> ⚠️ The example row above is for illustration only. Its text and references must be checked against the chosen reference (see §8) before they go into the app.

Some reminders are **etiquette-only** (no dua), e.g. "Exit with the right foot."

## 4. MVP scope (v1)

### Content categories (initial set)
1. Waking up
2. Bathroom — entering / exiting + etiquette
3. Wudu — before / after
4. Getting dressed / undressing
5. Leaving home
6. Entering home
7. Going to / entering / leaving the masjid
8. Eating & drinking — before / after / if you forgot Bismillah
9. Sleeping
10. Traveling (riding / starting a journey)
11. Sneezing (and replying)
12. Distress / anxiety
13. Rain — when it rains / after rain / excessive rain

Target: **~40–60 reminders**, each with a verified source.

### Features
- **Home:** grid/list of categories with icons.
- **Category view:** list of reminders in order of the moment (before → during → after).
- **Reminder view:** Arabic (large, right-to-left, proper Arabic font), transliteration, translation, etiquette steps, source.
- **Display toggles:** show/hide transliteration or translation (persisted).
- **Search:** locally across titles, categories, translation, transliteration, and Arabic. Search ignores diacritics without changing the displayed text.
- **Favorites:** star reminders, quick-access "Favorites" tab (stored locally on device).
- **Appearance:** follows the system setting by default, with persistent Light and Dark overrides.
- **Offline:** fully usable with no connection.
- **iPhone polish:** home-screen icon, splash, safe-area handling, no browser chrome.

### Non-goals for v1
- User accounts / cloud sync
- Push notifications (iOS web push is limited; revisit later)
- Audio recitation
- Prayer times
- Morning/evening adhkar collections (good v2 candidate)
- Multiple languages beyond English

## 5. Content principles (most important part)

1. **Authenticity first.** Every dua must have a source citation (collection + hadith number). Prefer Sahih/Hasan narrations; record grading when not from Bukhari/Muslim.
2. **Agents must never invent or "fill in" religious text.** Arabic, translation, and sources come from a vetted reference; anything uncertain is flagged for human review, not guessed.
3. **Human review gate:** all content changes are reviewed by you before merging.
4. **Copyright care:** hadith Arabic text is public domain, but many English translations and compilations (e.g. specific Hisn al-Muslim editions) are copyrighted. Use public-domain/permissively licensed translations or our own wording, and note the translation source.
5. **Consistent transliteration style** (define one scheme, e.g. simplified with ā/ī/ū and ' for ʿayn).

## 6. Technical approach (proposed)

| Concern | Choice | Why |
|---|---|---|
| Framework | Vite + React + TypeScript | Fast, simple, great PWA support |
| PWA | `vite-plugin-pwa` (Workbox) | Offline caching + manifest |
| Styling | Tailwind CSS | Quick, consistent UI; easy dark mode |
| Arabic font | Amiri or Noto Naskh Arabic (self-hosted) | Proper rendering with harakat, offline |
| Content | JSON files in `content/`, validated by a Zod schema | Easy to edit/review in PRs; agents can't ship malformed data |
| Local state | `localStorage` (favorites, toggles) | No backend needed |
| Tests | Vitest + React Testing Library; content schema test | CI catches broken content/UI |
| CI | GitHub Actions: lint, typecheck, test, build | Gate for every agent PR |
| Deploy | GitHub Pages via Actions on `main` | Free, automatic |

### Data model (draft)

```ts
type Category = {
  id: string;            // "bathroom"
  title: string;         // "Bathroom"
  icon: string;          // emoji or icon name
  order: number;
};

type Reminder = {
  id: string;            // "bathroom-enter"
  categoryId: string;
  title: string;         // "Before entering the bathroom"
  phase?: "before" | "during" | "after";
  arabic?: string;       // optional for etiquette-only entries
  transliteration?: string;
  translation?: string;
  etiquette?: string[];  // how-to steps
  repeat?: number;
  sources: { collection: string; reference: string; grade?: string }[];
  notes?: string;
  order: number;
};
```

## 6b. Design direction (from UI research — see `docs/ui-research.md`)

A **quiet, fast reference**, not a gamified habit tracker. It draws on Apple Design Award winners such as Crouton, Headspace, Flighty, Gentler Streak, and Speechify.

- **Navigation:** bottom bar with **Browse · Search · Favorites**. Settings is reached from Browse. Content follows Browse → Category → Reminder with a visible, labeled Back control. Scroll position is preserved.
- **Home:** "Browse by moment" with a 2-column category grid showing a subtle icon, a label, and a count. The grid reflows to 1 column at large text sizes. No forced onboarding or account.
- **Reminder detail:** one calm reading surface instead of stacked cards. Order: title → **Arabic (primary)** → transliteration → translation → ordered etiquette steps → source (always visible, works offline) → repeat count shown as text.
- **Type scale (starting tokens):** body 17px; Arabic **26–30px with line-height 1.7–1.9**, adjustable by the user; citations 14–15px with high contrast. Candidate fonts are **Amiri** and **Scheherazade New**, compared on a real device with real harakat.
- **Bidirectional text:** set `lang="ar" dir="rtl"` on Arabic blocks, use logical CSS properties, and wrap citations in `<bdi>`.
- **Theme:** warm neutral background with one muted accent. Appearance options are System, Light, and Dark. WCAG AA contrast is required, including for harakat and citations.
- **Accessibility:** 44×44px tap targets, pinch zoom kept enabled, and support for 200% text. No gesture-only actions. The favorite button uses `aria-pressed`. `prefers-reduced-motion` is respected.
- **PWA polish:** `viewport-fit=cover` with `env(safe-area-inset-*)`, an `apple-touch-icon`, and fonts and content precached. Haptics aren't available on iOS web, and push isn't part of v1.
- **Avoid:** streaks, confetti, tiny decorative Arabic, Arabic rendered as images, sources that only work online, and low-contrast gold text.

## 7. Delivery plan (first issues)

| # | Issue | Depends on |
|---|---|---|
| 1 | Scaffold: Vite + React + TS + Tailwind, lint/format, Vitest, CI, GitHub Pages deploy | — |
| 2 | PWA: manifest, icons, iOS meta tags, offline caching, standalone polish | 1 |
| 3 | Content schema + validation test + 2 seed categories (Bathroom, Leaving Home) | 1 |
| 4 | UI: Home → Category → Reminder views with Arabic/translit/English + toggles | 3 |
| 5 | Search + Favorites + dark mode | 4 |
| 6 | Content expansion: remaining categories (batched, human-reviewed) | 3 |

Sessions can run **1 → (2, 3 in parallel) → (4, 6 in parallel) → 5**.

## 8. Open questions

1. ~~**Content source**~~ **Decided:** verify every hadith against the original report on **sunnah.com**, including collection, number, exact Arabic, and grading. Hisn al-Muslim is used only to find duas. English translations are our own wording. See `docs/sunni-reminders-research.md`.
2. **Translation wording:** OK with our own clear English wording (with source cited), or must it match a specific published translation?
3. **Name / branding:** keep "Islamic Reminders", or something else? Any color/feel preference?
4. **v1 categories:** add/remove anything from the list in §4?
