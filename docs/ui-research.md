# Mobile UI design research: Islamic Reminders

## Executive direction

Design Islamic Reminders as a **quiet, fast reference**, not a streak-driven habit tracker. The strongest adjacent examples put the next useful piece of information where it is needed: Crouton’s step-by-step hierarchy, Headspace’s clearly named collections, Flighty’s contextual information, and Gentler Streak’s encouraging tone.

The proposed experience is:

- **Browse by moment**, with search and favorites always close.
- Put **readable Arabic first**, followed by independently controllable transliteration and translation.
- Make etiquette and hadith references easy to find without hiding essential information.
- Treat offline availability, accessible text, and trustworthy sourcing as part of the design—not technical extras.

**Evidence note:** Award status and the app characteristics below were checked against Apple’s published descriptions and the linked product documentation. The screen recommendations are design inferences, not claims that the apps use identical layouts. I did not perform hands-on testing of every app.

---

## 1. Verified award-winning apps studied

| App | Verified recognition | Design lesson for Islamic Reminders |
|---|---|---|
| **Crouton** | 2024 Apple Design Award, **Interaction** | Put the next step and supporting information where they are needed; reduce time spent operating the screen. [Apple](https://developer.apple.com/design/awards/2024/) |
| **Gentler Streak** | 2024 Apple Design Award, **Social Impact**; 2022 **Apple Watch App of the Year** | Encourage without guilt; organize information around personal context rather than comparison. [2024 award](https://www.apple.com/newsroom/2024/06/apple-announces-winners-of-the-2024-apple-design-awards/) · [2022 App Store award](https://www.apple.com/gw/newsroom/2022/11/app-store-awards-celebrate-the-best-apps-and-games-of-2022/) |
| **Bears Gratitude** | 2024 Apple Design Award, **Delight and Fun** | Warmth and welcoming touchpoints can support a reflective daily practice without a complicated interface. [Apple](https://developer.apple.com/design/awards/2024/) |
| **Headspace** | 2023 Apple Design Award, **Social Impact**; 2022 Social Impact finalist | Use clearly labeled, understandable collections and a consistent, reassuring visual language. [2023](https://developer.apple.com/design/awards/2023/) · [2022](https://developer.apple.com/design/awards/2022/) |
| **Flighty** | 2023 Apple Design Award, **Interaction** | Prioritize the information needed at the current stage of a journey; use familiar conventions. [Apple](https://developer.apple.com/design/awards/2023/) |
| **Duolingo** | 2023 Apple Design Award, **Delight and Fun**; Social Impact finalist | Break learning into approachable units. Its challenges and streaks are evidence of one engagement approach—not necessarily the right one for a devotional reference. [Apple](https://developer.apple.com/design/awards/2023/) |
| **Halide Mark II** | 2022 Apple Design Award, **Visuals and Graphics** | An interface can offer depth while keeping essentials prominent and the main view uncluttered. [Apple](https://developer.apple.com/design/awards/2022/) |
| **(Not Boring) Habits** | 2022 Apple Design Award, **Delight and Fun**; Visuals and Graphics finalist | A coherent visual identity and responsive feedback can make routine actions feel considered. Do not assume its native haptics are reproducible on iOS web. [Apple](https://developer.apple.com/design/awards/2022/) |
| **Speechify** | 2025 Apple Design Award, **Inclusivity** | Reduce cognitive load and treat readable text, VoiceOver, and text-size support as central design requirements. [Apple](https://developer.apple.com/design/awards/2025/) |

**Relevant finalists, not winners:** Apple lists **iA Writer** and **Mela** as 2025 Interaction finalists. iA Writer emphasizes distraction-free text and offers library/preview swipes; Mela highlights the relevant cooking step. Both are useful references, but their finalist status should not be described as a win. [Apple, 2025](https://developer.apple.com/design/awards/2025/)

**Pillars:** Its [App Store listing](https://apps.apple.com/bj/app/pillars-prayer-times-qibla/id1559086853) describes an intentionally elegant prayer experience. I did **not** verify an Apple Design Award or App Store Award for Pillars and make no award claim.

---

## 2. Pattern catalog: recommendations for this app

### Navigation and information architecture

**Recommendation: three top-level destinations—Browse, Search, Favorites—with Settings accessible from Browse.**

- Use **Browse → Category → Reminder** as a conventional hierarchical stack. Keep a visible, labeled Back control; do not make a swipe gesture the only way back.
- Keep top-level destinations stable rather than creating a tab for each of the approximately 12 categories.
- Use recognizable icons **and labels**. Make the active destination visible through more than color alone.
- Preserve scroll position when returning from a reminder to its category.
- Consider a persistent bottom bar for top-level sections, but test it with the keyboard, zoom, landscape, and the home indicator. A detail screen can retain it if it does not crowd the reading experience.

**Evidence:** Apple highlights Headspace’s understandable collections and Flighty’s contextual information placement. [Apple, 2023](https://developer.apple.com/design/awards/2023/) Apple’s [navigation guidance](https://developer.apple.com/design/human-interface-guidelines/navigation) distinguishes app-level navigation from moving through hierarchical content.

### Home and category discovery

- Lead with a plain title such as **“Browse by moment”** and a visible search entry point.
- Use a **two-column category grid** at ordinary iPhone widths: icon, category name, and optionally a small reminder count. At larger text sizes or narrow widths, reflow to one column rather than truncating.
- Name moments in users’ words: **Sleeping**, **Eating**, **Leaving home**. If a category contains both entering and leaving, make that distinction explicit on the next screen.
- Keep category illustrations subtle. They support scanning; they should not compete with labels.
- Skip mandatory onboarding. A short, dismissible explanation of offline access or text settings is enough if testing shows it is needed.

**Evidence:** Headspace’s collections are clearly labeled by purpose; Crouton makes information easy to find at the moment it is needed. [Apple, 2023](https://developer.apple.com/design/awards/2023/) · [Apple, 2024](https://developer.apple.com/design/awards/2024/)

### Reminder detail: reading hierarchy

Use a vertically scrolling, selectable-text page:

1. **Title and moment**—for example, “Before eating.”
2. **Arabic**—visually primary, right-aligned, with generous line spacing.
3. **Transliteration**, if enabled.
4. **English translation**, if enabled.
5. **Etiquette**—short ordered steps where order matters.
6. **Source**—collection and hadith number, always readable.
7. **Repeat count**, where the reviewed content specifies one.

Put a clearly labeled favorite button near the title. Offer compact **“Show transliteration”** and **“Show translation”** controls near the reading content as well as persistent defaults in Settings.

Do not turn every element into a separate card. A single reading surface with headings, spacing, and restrained dividers is likely calmer. Preserve the source and step content offline; an external source link may supplement the citation but must not be its only form.

**Evidence:** Apple praises Crouton’s information hierarchy and step-by-step presentation. [Apple](https://developer.apple.com/design/awards/2024/) Quran.com provides separate Arabic, translation, and word-by-word views, plus transliteration and text-size preferences. [Quran.com](https://quran.com/explore/build-your-personalized-quran-experience)

### Typography and Arabic

The following are **starting design tokens to test**, not Apple or Arabic typography standards:

| Element | Starting size | Suggested treatment |
|---|---:|---|
| Screen title | 28–34 CSS px | Semibold; allow wrapping |
| Section heading | 20–22 px | Semibold |
| Body, steps, translation | 17 px | Regular, approximately 1.45–1.6 line-height |
| Transliteration | 16–17 px | Regular; distinct label, not dependent on italics |
| Citation and metadata | 14–15 px | High contrast; expandable if long |
| **Arabic dua** | **26–30 px** | Regular; start around **1.7–1.9 line-height**, adjusted per font and text |

Apple’s native default body style is **17 pt**; that is a useful visual reference, not a guarantee that CSS pixels and native points or Dynamic Type behave identically. Apple advises minimizing truncation as text grows. [Apple typography](https://developer.apple.com/design/human-interface-guidelines/typography)

**Font candidates**

- **Amiri**: traditional Naskh; designed for books and running text. A strong first candidate for devotional passages. [Google Fonts: Amiri Quran](https://fonts.google.com/specimen/Amiri+Quran)
- **Scheherazade New**: traditional extended Arabic with OpenType support and a documented SIL Open Font License. [SIL](https://software.sil.org/scheherazade/)
- **Noto Naskh Arabic**: a second Naskh candidate worth comparing on actual devices.
- **KFGQPC Uthmanic**: consider only if its script style and exact glyph repertoire suit the content; verify the specific font file’s redistribution and web-embedding terms. A Quran-oriented script is not automatically the best default for everyday duas.

Test the actual passages and their **harakat**, not merely sample alphabet glyphs. Do not use tight fixed-height containers, clip overflow, apply Latin-style letter spacing, or convert the Arabic to images. W3C’s Arabic layout requirements describe the importance of correct shaping, marks, and bidirectional layout. [W3C Arabic Layout Requirements](https://www.w3.org/TR/alreq/)

**Bidirectional text:** Set each content block’s language and direction independently. Use logical CSS properties such as `padding-inline` and `text-align: start`; isolate mixed-direction fragments rather than reversing strings manually.

```html
<p lang="ar" dir="rtl" class="dua-arabic">…</p>
<p lang="en" dir="ltr">… transliteration …</p>
<p lang="en" dir="ltr">… translation …</p>
<p>Source: <bdi dir="ltr">Sahih …, 123</bdi></p>
```

For an English UI, the interface itself can remain LTR while Arabic passages are RTL. If a full Arabic UI is added later, test navigation, punctuation, numbers, and icon direction separately.

### Color, dark mode, and materials

- Use a restrained palette: a warm neutral background, near-black text, and one muted accent. Treat green or geometric motifs as optional design choices, not requirements.
- Provide **System / Light / Dark**, with System as the initial setting. Use dedicated dark surfaces and text colors; do not simply invert the light palette.
- Verify contrast for Arabic marks, citations, disabled-looking metadata, and selected states. Target at least **4.5:1 for normal text** and **3:1 for qualifying large text** under WCAG AA. [W3C contrast guidance](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
- A solid bottom bar is safer than translucent blur if content behind it compromises readability. If using a material-like blur, provide a solid fallback and test contrast.
- For symbols, use a consistently weighted, appropriately licensed SVG icon set. Apple’s [SF Symbols](https://developer.apple.com/sf-symbols/) are designed for Apple platforms; review their applicable terms before using exported assets on the web.

### Motion, gestures, and feedback

- Keep transitions short and functional: a subtle page transition or immediate favorite-state change is enough.
- Respect `prefers-reduced-motion`; remove nonessential movement rather than merely slowing it.
- Use clear visual and accessible feedback—e.g., “Added to favorites”—without requiring sound or vibration.
- Do not use hidden swipes as the only way to favorite, navigate, or reveal sources.
- Avoid confetti, streak-loss warnings, or competitive leaderboards around devotional practice. Gentler Streak’s encouraging tone is a more appropriate model than copying gamification wholesale. [Apple](https://www.apple.com/newsroom/2024/06/apple-announces-winners-of-the-2024-apple-design-awards/)

### Accessibility

- Aim for **at least 44 × 44 CSS px** touch targets as a practical web approximation of Apple’s **44 × 44 pt** native guidance; test on physical devices. [Apple buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- Use real links, buttons, headings, lists, and checkboxes/switches; give the favorite button a state such as `aria-pressed`.
- Set `lang="ar"` on Arabic text so VoiceOver can select an appropriate language where available; test the actual voice and pronunciation.
- Support pinch zoom and 200% text enlargement without clipping, overlapping controls, or losing content.
- Use scalable units and a user-adjustable Arabic size. A web page does **not** automatically inherit all native Dynamic Type behavior merely because it uses the system font; test Safari text settings and any `-apple-system-*` text-style shorthands on supported versions. [Example implementation discussion](https://github.com/rdela/apple-system-body-dynamic-type/blob/trunk/README.md)
- Ensure visible keyboard focus and a sensible VoiceOver reading order: title → Arabic → transliteration → translation → steps → source.

---

## 3. Screen-by-screen direction

### Home / Browse

- Header: **Islamic Reminders**, with Settings as a labeled icon button.
- Search field or prominent search shortcut.
- **“Browse by moment”** followed by the category grid.
- Optionally show a small **Favorites** shortcut if it is useful in testing; avoid a large dashboard competing with categories.
- No account requirement or install prompt blocking first use.

### Category

- Back button and category title.
- A simple list of moments, such as **Before eating** and **After eating**.
- Each row gets a full-width tap target; optional one-line explanatory text. Do not show tiny Arabic excerpts if they are too small to read.
- Preserve the list’s position on return.

### Reminder detail

- Compact header with Back and Favorite.
- Prominent Arabic reading block; transliteration and translation directly below when enabled.
- Independent visibility controls, with settings remembered.
- Ordered etiquette steps and a visible citation.
- If a repeat count is relevant, display it as information—e.g., **“Repeat 3 times”**—without forcing a counter interaction.

### Search

- Immediately focus a labeled search field when appropriate; do not obscure results under the keyboard or bottom bar.
- Search titles, categories, English meaning, transliteration, and Arabic. Normalize searchable variants carefully, but **never change the stored or displayed sacred text**.
- For 40–60 reminders, local search is sufficient. Show the matching moment and category.
- Empty query: suggest a few examples such as “sleep” or “leaving home.” No results: offer spelling suggestions and a clear way to reset.

### Favorites

- Reuse the same row design as category results.
- Empty state: **“Your saved reminders will appear here.”** Add a **Browse reminders** action.
- Store favorites locally and explain that they are device-local unless a future sync feature is added.

### Settings

- **Reading:** transliteration on/off, translation on/off, Arabic text size.
- **Appearance:** System, Light, Dark.
- **About:** content-source and review information, app version, and a concise offline-storage explanation.
- Keep settings understandable without a tutorial; explain any reset action before it removes local preferences.

---

## 4. iPhone PWA polish and limitations

### Install and launch

- Supply a web app manifest with a stable `id`, name, icons, `start_url`, and `display: "standalone"`; test installation through Safari’s **Share → Add to Home Screen** flow.
- Provide an `apple-touch-icon`; WebKit says it takes precedence over manifest icons when both are supplied. Test the actual icon on a home screen. [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Apple’s archived web-app configuration documentation describes `apple-mobile-web-app-capable`, status-bar styles, and startup images. Treat these as **compatibility options**, not a promise of identical splash or status-bar behavior across all iOS releases. Test launch appearance in supported versions. [Apple archived guide](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html)
- Prefer a fast first render with a matching background over relying on a custom splash screen.

### Safe areas and bottom navigation

With `viewport-fit=cover`, paint backgrounds edge-to-edge but keep controls outside the unsafe areas:

```html
<meta name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover">
```

```css
.app-header {
  padding-top: max(12px, env(safe-area-inset-top, 0px));
}

.bottom-nav {
  padding-inline: max(16px, env(safe-area-inset-left, 0px))
                  max(16px, env(safe-area-inset-right, 0px));
  padding-bottom: max(8px, env(safe-area-inset-bottom, 0px));
}
```

Account for the **entire rendered navigation height** in the scrolling content’s bottom padding. Test portrait, landscape, zoom, and the software keyboard; do not place a tappable control under the home indicator. [WebKit safe-area guidance](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)

### Touch and scrolling

- A mobile viewport enables WebKit’s fast-tap optimization at initial scale. Use `touch-action: manipulation` selectively on controls when useful; keep pinch zoom available. Do not add a legacy FastClick library by default. [WebKit](https://webkit.org/blog/5610/more-responsive-tapping-on-ios/)
- Keep visible pressed and focus feedback. Do not remove tap highlighting unless an equally clear replacement exists.
- Avoid blanket scroll locking or overscroll suppression. Test any `overscroll-behavior` treatment in the actual standalone app, particularly for back navigation, nested scrolling, and keyboard use.

### Haptics and notifications

- **Haptics:** Do not rely on `navigator.vibrate()` for iOS Safari or Home Screen web apps. Native apps’ rich haptics are not generally available to this PWA. Some native controls can produce system feedback, but that is not a dependable general-purpose haptic API. [Compatibility discussion](https://dev.to/wingo-ui/web-vibration-api-haptic-feedback-on-android-and-iphone-32bk)
- **Push:** iOS/iPadOS **16.4+** supports Web Push for web apps added to the Home Screen, with permission requested in response to a user action. A Safari tab is not the equivalent installed-app context. Push requires a service worker and a push service/server; it is **not an offline local notification scheduler**. The core app should work without it. [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)

### Offline reliability

- Precache the application shell, reminder data, icons, and the exact font assets required to read all included text. Self-host fonts where licensing permits.
- Test **first install online → reopen offline → navigate directly to a reminder → search → favorite → restart offline**. Also test a failed or interrupted update.
- Use a coherent versioned cache/update strategy so app code and content do not become incompatible.
- Local browser storage can be cleared or evicted. Do not imply favorites are backed up; consider an export/backup path if losing them would matter.

---

## 5. Lessons from Islamic reading products

- **Quran.com** documents separate Arabic, translation, and word-by-word views; show/hide transliteration; independently adjustable Arabic and translation sizes; script choices; and light/dark/sepia themes. The transferable lesson is **reader control without changing the underlying text**. These are Quran-reading patterns, so adapt them to short duas rather than assuming every Quran feature is needed. [Quran.com](https://quran.com/explore/build-your-personalized-quran-experience)
- **Muslim Pro** documents choosing or hiding transliteration in Quran text settings. The transferable lesson is to make the current reading preference explicit and reversible. Its documentation also notes a download for certain transliterations; Islamic Reminders should instead bundle its chosen content for its offline-first promise. [Muslim Pro support](https://support.muslimpro.com/help/hi/articles/how-to-change-the-quran-transliteration)
- **Pillars** is a useful adjacent aesthetic reference for a prayer-focused app, but its listing alone does not establish how it renders the particular Arabic/transliteration/translation layout required here. [App Store](https://apps.apple.com/bj/app/pillars-prayer-times-qibla/id1559086853)
- I did not verify current, detailed presentation patterns for **Tarteel** or **Hallow** during this research; they should be hands-on comparison candidates rather than evidence for specific UI claims.

**Content trust:** A beautiful interface cannot establish religious accuracy. Before release, have qualified reviewers check the Arabic and diacritics, transliterations, translations, etiquette wording, repeat counts, source numbers, and any relevant differences in interpretation. Make corrections versionable and attributable.

---

## 6. Anti-patterns to avoid

- Treating a native award-winning interaction as automatically possible in a PWA—especially **haptics**, native widgets, or background scheduling.
- Tiny, decorative Arabic with clipped harakat; rendering text as an image; or applying Latin letter-spacing to Arabic.
- Hiding the source behind a network-only link or presenting a citation whose number has not been verified.
- Conflating translation with transliteration, or making either impossible to hide.
- Excessive cards, ornamental backgrounds, low-contrast gold text, or motion that competes with reading.
- Streak shame, forced reminders, intrusive onboarding, and account creation for an offline reference.
- Gesture-only controls, unlabeled icons, disabled zoom, fixed-height text containers, or navigation under the home indicator.
- Claiming “available offline” before testing installed, restarted, and directly opened deep-link states offline.

## Primary sources

- Apple Design Awards: [2022](https://developer.apple.com/design/awards/2022/) · [2023](https://developer.apple.com/design/awards/2023/) · [2024](https://developer.apple.com/design/awards/2024/) · [2025](https://developer.apple.com/design/awards/2025/)
- Apple: [2022 App Store Awards](https://www.apple.com/gw/newsroom/2022/11/app-store-awards-celebrate-the-best-apps-and-games-of-2022/) · [2024 Design Award announcement](https://www.apple.com/newsroom/2024/06/apple-announces-winners-of-the-2024-apple-design-awards/)
- Apple HIG: [Typography](https://developer.apple.com/design/human-interface-guidelines/typography) · [Navigation](https://developer.apple.com/design/human-interface-guidelines/navigation) · [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) · [SF Symbols](https://developer.apple.com/sf-symbols/)
- WebKit: [Home Screen web apps and Web Push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) · [Safe-area insets](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) · [Responsive tapping](https://webkit.org/blog/5610/more-responsive-tapping-on-ios/)
- W3C: [Arabic Layout Requirements](https://www.w3.org/TR/alreq/) · [WCAG contrast](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
- Reading and fonts: [Quran.com personalization](https://quran.com/explore/build-your-personalized-quran-experience) · [Muslim Pro transliteration](https://support.muslimpro.com/help/hi/articles/how-to-change-the-quran-transliteration) · [Scheherazade New](https://software.sil.org/scheherazade/) · [Amiri Quran](https://fonts.google.com/specimen/Amiri+Quran)