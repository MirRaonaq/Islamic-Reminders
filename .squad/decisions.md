# Squad Decisions

## Active Decisions

- **Delivery sequence:** Follow [the product spec §7](../docs/spec.md#7-delivery-plan-first-issues). The scaffold is on `main`; pick up PWA and content schema/seed as separate tracks. The schema/seed unlocks Browse/detail and batched content expansion; Browse/detail unlocks Search, Favorites, and dark mode. Use [routing.md](routing.md) for ownership; do not assume future tracks are authorized.
- **Content release gate:** [AGENTS.md](../AGENTS.md#religious-content-rules-strict) and [the product spec §5](../docs/spec.md#5-content-principles-most-important-part) govern every change. Content Curator checks original reports and citations; QA verifies the data contract but does not replace human content review before merge.
- **App boundaries:** Keep v1 local and offline after first load, including Arabic fonts, bundled content, and readable citations. Follow [the product spec §4 and §6–6b](../docs/spec.md) and [UI research](../docs/ui-research.md) rather than expanding into excluded features.

## Governance

- Record cross-role decisions here and defer product or religious judgments to the user or a qualified human reviewer.
- Squad is interactive only in this setup; the existing CI and GitHub Pages workflows stay unchanged.
