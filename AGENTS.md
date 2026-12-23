# AGENTS.md — Islamic Reminders

Instructions for AI coding agents working in this repository.

## What this is
An offline-first PWA (installable on iPhone via "Add to Home Screen") showing everyday Sunnah duas and etiquette, each with Arabic, transliteration, English translation, and a cited source. See `docs/spec.md`.

## Stack
Vite + React + TypeScript, Tailwind CSS, vite-plugin-pwa, Vitest + React Testing Library, Zod for content validation. Deployed to GitHub Pages.

## Commands
- `npm install` — install
- `npm run dev` — local dev server
- `npm run lint` / `npm run typecheck` / `npm test` / `npm run build`
- All four must pass before opening a PR.

## Layout
- `src/` — app code (components, routes, hooks)
- `content/` — JSON content (`categories.json`, `reminders/<category>.json`)
- `src/content/schema.ts` — Zod schema; `content.test.ts` validates all content
- `public/` — icons, manifest assets, self-hosted fonts

## Religious content rules (strict)
0. **Reference:** sunnah.com is the source of truth. Every hadith must match its sunnah.com report (collection, number, Arabic wording, grading) and include the sunnah.com URL. Verified draft content lives in `docs/sunni-reminders-research.md`.
1. **Never invent, paraphrase from memory, or "complete" Arabic text, hadith, or sources.** Only add content provided in the task or verified against the named reference.
2. Every dua must include at least one `sources` entry (collection + reference). Include `grade` when not from Sahih al-Bukhari or Sahih Muslim.
3. If anything is uncertain, leave it out and list it under **"Needs human review"** in the PR description.
4. Do not copy copyrighted translations verbatim; note the translation source in the PR.
5. Preserve harakat (diacritics) exactly. Arabic is rendered `dir="rtl"` `lang="ar"` with the Arabic font.
6. Transliteration style: ā ī ū for long vowels, `'` for ʿayn/hamza, no other diacritics.

## UI conventions
- Follow the design direction in `docs/spec.md` §6b and the detailed guidance in `docs/ui-research.md`.
- Mobile-first; respect iOS safe areas; large tap targets (≥44px).
- Arabic text larger than Latin text; clear visual separation of Arabic / transliteration / translation.
- Support dark mode via `prefers-color-scheme`.
- Must work fully offline after first load.

## PRs
- Small, focused PRs tied to one issue.
- Include screenshots (mobile viewport) for UI changes.
- Content PRs: list every added/changed reminder with its source.

## Squad
- To work with the repo's [Squad team](.squad/team.md), run `copilot --agent squad` from the repository root and describe the task. This file remains authoritative for all members.
