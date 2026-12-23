# Fact Checker Audit Trail

> Append-only evidence log. Entries are succinct — verdict + citation, never raw source material.

<!-- Fact Checker appends findings below -->

## Verification Report — Current reminders (2026-12-23)

Scope: all 26 reminder IDs in the 12 current `content/reminders/*.json` files. Compared the matching numbered entry in `docs/sunni-reminders-research.md` with each cited Sunnah.com report, including Arabic text/harakat, transliteration, attribution, report identifier, applicable grade, and relevant caveats. Sources below were opened directly.

Verdict totals: 23 ✅ Verified, 2 ⚠️ Unverified, 1 ❌ Contradicted (26 total).

- ✅ **waking-up-praise** — Research §1, entry 1; [Sahih al-Bukhari 6312](https://sunnah.com/bukhari:6312) and [183](https://sunnah.com/bukhari:183). Waking wording and additional night action align; collection/report IDs match.
- ✅ **bathroom-enter** — Research §2, entry 2; [Sahih al-Bukhari 142](https://sunnah.com/bukhari:142) and [153](https://sunnah.com/bukhari:153). Supplication and right-hand cleaning etiquette match; no unsupported left-foot rule is added.
- ✅ **bathroom-exit** — Research §2, entry 3; [Sunan Abi Dawud 30](https://sunnah.com/abudawud:30). Arabic/transliteration and Sahih—al-Albani grade match.
- ✅ **wudu-before** — Research §3, entry 4; [Sunan Abi Dawud 101](https://sunnah.com/abudawud:101). Source says to mention Allah and shows Sahih—al-Albani; the short formula is presented as an implementation, with the research’s authentication/legal dispute caveat retained.
- ✅ **wudu-after** — Research §3, entry 5; [Sahih Muslim 234a](https://sunnah.com/muslim:234a). Testimony wording, transliteration, collection, and report ID match; no longer variant is combined.
- ✅ **getting-dressed-garment** — Research §4, entry 6; [Sunan Abi Dawud 4023](https://sunnah.com/abudawud:4023) and [Sahih al-Bukhari 168](https://sunnah.com/bukhari:168). Arabic and transliteration match; grade correctly excludes Abi Dawud’s “later sins” addition, and Bukhari supports the general right-side preference.
- ✅ **getting-dressed-new-garment** — Research §4, entry 7; [Jami' at-Tirmidhi 1767](https://sunnah.com/tirmidhi:1767). Text and “name the garment” detail match; Sunnah.com shows Hasan (Darussalam).
- ✅ **leaving-home-entrust** — Research §5, entry 8; [Sunan Abi Dawud 5095](https://sunnah.com/abudawud:5095). Wording, leaving-home context, collection/report ID, and Sahih—al-Albani grade match.
- ⚠️ **entering-home-remember** — Research §6, entry 9; [Sahih Muslim 2018a](https://sunnah.com/muslim:2018a), with [Qur’an 24:61](https://quran.com/24/61) as cited in research. Muslim supports remembering Allah on entry/eating; the verse supports greeting on entering, but the JSON `sources` array lists only Muslim 2018a. Mark unverified until the missing metadata citation is resolved. JSON correctly avoids claiming Muslim prescribes an exact phrase; its weak-formula caveat matches [Abi Dawud 5096](https://sunnah.com/abudawud:5096) (Da'if—al-Albani), and the disputed Tirmidhi grading is accurately noted at [Tirmidhi 2698](https://sunnah.com/tirmidhi:2698).
- ⚠️ **masjid-light** — Research §7, entry 10; [Sahih al-Bukhari 6316](https://sunnah.com/bukhari:6316). Arabic/transliteration and report match, but the report’s context is night prayer/Fajr, not an explicit instruction to say it while walking to a mosque. Existing note recognizes this; review the `phase`/`etiquette` wording so it cannot imply transmitted mosque-travel timing.
- ✅ **masjid-enter** — Research §7, entry 11; [Sahih Muslim 713a](https://sunnah.com/muslim:713a). Arabic/transliteration and entry context match.
- ✅ **masjid-exit** — Research §7, entry 12; [Sahih Muslim 713a](https://sunnah.com/muslim:713a). Arabic/transliteration and exit context match.
- ❌ **eating-drinking-before** — Research §8, entry 13; [Sahih al-Bukhari 5376](https://sunnah.com/bukhari:5376) supports the reported instruction and the wording is an implementation. However, the JSON `notes` parenthetical cites [Sahih Muslim 2024a](https://sunnah.com/muslim:2024a) alongside the statement about authentic reports of drinking while standing; 2024a reports disapproval of standing, so it does not support that side of the caveat. The standing report is independently present at [Sahih al-Bukhari 5617](https://sunnah.com/bukhari:5617), not the cited Muslim 2024a. Citation mismatch confirmed.
- ✅ **eating-drinking-forgot** — Research §8, entry 14; [Sunan Abi Dawud 3767](https://sunnah.com/abudawud:3767). Wording, meal context, and Sahih—al-Albani grade match.
- ✅ **eating-drinking-after** — Research §8, entry 15; [Jami' at-Tirmidhi 3458](https://sunnah.com/tirmidhi:3458). Arabic/transliteration and report match; Tirmidhi’s Hasan gharīb and Sunnah.com’s Hasan (Darussalam) are both reflected.
- ✅ **eating-drinking-guest** — Research §8, entry 16; [Sahih Muslim 2042a](https://sunnah.com/muslim:2042a). Supplication and host context match.
- ✅ **sleeping-bedtime** — Research §9, entry 17; [Sahih al-Bukhari 6312](https://sunnah.com/bukhari:6312), with [6311](https://sunnah.com/bukhari:6311) for separate wudu/right-side etiquette. Wording and distinction between reports match.
- ✅ **sleeping-dust-bed** — Research §9, entry 18; [Sahih al-Bukhari 6320](https://sunnah.com/bukhari:6320). Bed-shaking instruction and supplication match.
- ✅ **sleeping-tasbih** — Research §9, entry 19; [Sahih al-Bukhari 5361](https://sunnah.com/bukhari:5361). Text and 33/33/34 counts match.
- ✅ **sleeping-quran** — Research §9, entry 20; [Sahih al-Bukhari 2311](https://sunnah.com/bukhari:2311) and [5017](https://sunnah.com/bukhari:5017). Ayat al-Kursi and three-surah hand-recitation/wiping practices match their respective reports; no Qur’anic text is invented or attributed to these hadiths.
- ✅ **sleeping-bad-dream** — Research §9, entry 21; [Sahih Muslim 2261a](https://sunnah.com/muslim:2261a). Three light blows/spits and seeking refuge match; both research and JSON correctly state that the report supplies no fixed verbal formula.
- ✅ **traveling-setting-out** — Research §10, entry 22; [Sahih Muslim 1342](https://sunnah.com/muslim:1342). Arabic/transliteration, three takbirs, travel context, and report ID match.
- ✅ **traveling-return** — Research §10, entry 23; [Sahih Muslim 1342](https://sunnah.com/muslim:1342). Return phrase and context match.
- ✅ **sneezing-exchange** — Research §11, entry 24; [Sahih al-Bukhari 6224](https://sunnah.com/bukhari:6224). Three-part exchange matches the report; masculine singular `yarhamuka` is source-specific and the gender/plural variants remain a scholar-review caveat.
- ✅ **distress-time** — Research §12, entry 25; [Sahih al-Bukhari 6346](https://sunnah.com/bukhari:6346). Arabic/transliteration and distress context match.
- ✅ **distress-worry-grief** — Research §12, entry 26; [Sahih al-Bukhari 6369](https://sunnah.com/bukhari:6369). Wording matches; the separate morning/evening story is correctly excluded as weak by [Abi Dawud 1555](https://sunnah.com/abudawud:1555) (Da'if—al-Albani).

### Human/content review

- **Eating/drinking before — `notes`:** correct the non-supporting Muslim 2024a citation for reports permitting drinking while standing; the text is contradictory to the stated permissive evidence. Bukhari 5617 is a directly verified example; do not treat it as a silent content edit.
- **Prayer for light — `phase`, `etiquette`, `notes`:** preserve the distinction between an authentic supplication and the report’s night-prayer/Fajr setting; source does not establish a mosque-travel-specific timing.
- **Remember Allah on entry — `sources`:** the greeting statement is supported in research by Qur’an 24:61, while the JSON source list names only Muslim 2018a (which supports remembrance, not the greeting). Review whether that separate Qur’an citation should be represented in content metadata.
- **Before wudu — `notes`:** scholar review remains appropriate for the disputed authentication/legal consequences already disclosed in the research and JSON.
- **Sneeze exchange — `arabic`, `transliteration`, `notes`:** review gender/plural variants before using the source-specific masculine singular form as a universal interface form.
- **Bedtime Qur’an practice — Arabic/transliteration/translation fields:** intentionally absent pending reviewed Qur’an text and licensed transliteration/translation, as the research and JSON note state.

Verification limits: all Sunnah.com reports cited by the current reminders and the above relevant caveat reports were retrieved. No religious text was normalized or repaired. Translation licensing and school-specific jurisprudential conclusions were outside this report’s factual source check.

## Re-verification — corrected fields (2026-12-23)

- ✅ **eating-drinking-before** — The JSON note now cites [Sahih al-Bukhari 5617](https://sunnah.com/bukhari:5617), which explicitly reports drinking Zamzam while standing, supporting the note’s qualification that not all standing is labeled forbidden. The primary [Bukhari 5376](https://sunnah.com/bukhari:5376) citation remains correct for the eating instruction. **Human review:** research §8 still points to Muslim 2024a for the standing-report caveat; that research citation remains non-supporting and should be reconciled separately.
- ✅ **masjid-light** — The JSON etiquette and note accurately limit [Sahih al-Bukhari 6316](https://sunnah.com/bukhari:6316) to the authentic supplication’s night-prayer/Fajr context and expressly avoid claiming mosque-travel timing. The report text confirms that context and the cited wording. **Human review:** retain the caveat that this citation does not establish saying the supplication while walking to a mosque.
- ✅ **entering-home-remember** — The JSON now includes [Qur’an 24:61](https://quran.com/24/61), whose text refers to greeting when entering houses; [Sahih Muslim 2018a](https://sunnah.com/muslim:2018a) supports remembering Allah on entry and while eating. The two metadata citations therefore match the two distinct claims. **Human review:** greeting-related hadith grading caveats in the existing note remain appropriately disclosed.

Only `.squad/fact-checker/audit-trail.md` was modified by this re-verification.
