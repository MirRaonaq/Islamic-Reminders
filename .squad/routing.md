# Work Routing

How to decide who handles what.

## Routing Table

| Work Type                     | Route To     | Examples                                                                                                                                                                              |
| ----------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture and sequencing   | lead         | Resolve cross-role contracts, review design, and check dependencies in spec §7.                                                                                                       |
| PWA and deployment            | platform     | §7 #2: manifest, icons, iOS metadata, caching, standalone and Pages subpath.                                                                                                          |
| Content schema and seed       | content      | §7 #3: Zod contract and validation with QA; verified Bathroom and Leaving Home seeds.                                                                                                 |
| Reminder UI and preferences   | frontend     | §7 #4: Browse → Category → Reminder and display toggles. §7 #5: Search, Favorites, dark mode.                                                                                         |
| Content expansion             | content      | §7 #6: remaining categories in human-reviewed batches.                                                                                                                                |
| Religious-content fact checks | fact-checker | Compare each reminder with the [research draft](../docs/sunni-reminders-research.md) and its cited Sunnah.com report; log verdicts in the [audit trail](fact-checker/audit-trail.md). |
| Verification and regressions  | qa           | Vitest/RTL, schema validation with content, accessibility with frontend, installed/offline checks with platform.                                                                      |

## Rules

1. Include [AGENTS.md](../AGENTS.md) and the [shared religious-content gate](team.md#required-for-every-member) in every assignment. Route any religious wording or attribution change to `content`; QA and automated checks cannot grant religious approval.
2. With the scaffold on `main`, PWA (#2) and content schema/seed (#3) can start independently. Browse/detail (#4) and content expansion (#6) both wait for #3 and can then run in parallel. Search/Favorites/dark mode (#5) waits for #4. These are spec item numbers, not GitHub issue IDs.
3. Assign one owner per file, agree on contracts before parallel edits, and involve `qa` early. Escalate cross-cutting conflicts to `lead`.
4. Route user-requested work only. Do not start watch mode, create or assign issues, open PRs, deploy, or merge without explicit user direction.
5. Fact Checker verifies evidence and records verdicts; it does not edit religious content or replace human review. Route contradictions to `content` for a grounded revision, and keep unresolved items under **Needs human review**.
