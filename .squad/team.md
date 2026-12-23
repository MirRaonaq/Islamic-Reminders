# Squad Team

> Islamic Reminders: an offline-first iPhone PWA for everyday Sunnah duas and etiquette.

## Coordinator

| Name  | Role        | Notes                                              |
| ----- | ----------- | -------------------------------------------------- |
| Squad | Coordinator | Routes work, enforces handoffs and reviewer gates. |

## Members

| Name         | Role                        | Charter                                 | Status    |
| ------------ | --------------------------- | --------------------------------------- | --------- |
| lead         | Lead / Architect            | `.squad/agents/lead/charter.md`         | ✅ Active |
| frontend     | Frontend / UI Engineer      | `.squad/agents/frontend/charter.md`     | ✅ Active |
| platform     | PWA / Platform Engineer     | `.squad/agents/platform/charter.md`     | ✅ Active |
| content      | Content Curator             | `.squad/agents/content/charter.md`      | ✅ Active |
| qa           | Tester / QA                 | `.squad/agents/qa/charter.md`           | ✅ Active |
| fact-checker | Fact Checker / Verification | `.squad/agents/fact-checker/charter.md` | ✅ Active |

## Project Context

- **Project:** Islamic Reminders
- **Stack:** Vite, React, TypeScript, Tailwind CSS, vite-plugin-pwa, Zod, Vitest, React Testing Library, GitHub Pages.
- **Created:** 2026-12-23

## Required for every member

- Read [AGENTS.md](../AGENTS.md) before acting. It is the authoritative repository instruction file. The coordinator must include it and the religious-content gate below in every specialist handoff, even for UI, platform, test, or fixture work.
- **Religious content gate:** Sunnah.com is the source of truth for hadith. Never invent, paraphrase from memory, or fill in Arabic, hadith, or sources. Preserve harakat; match the Sunnah.com report's collection, number, exact Arabic, and grading, and include its URL. Keep citations readable offline. Don't copy copyrighted translations. Omit uncertain material and record it under **Needs human review**; all content changes require human review before merge. The [research draft](../docs/sunni-reminders-research.md) aids verification but is not approval.
