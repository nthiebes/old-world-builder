# UI/UX study — building and reading Old World army lists

Date: 2026-12-20
Scope: creating lists, configuring units, validating legality, consulting rules, and reading/exporting lists. Playing tools (Game view, Battle Tavern, game assistant) are intentionally out of scope for this iteration.

## 1. What the task really is

A wargame list builder is not a simple form. It is a dense constraint editor with two intertwined jobs:

1. **Compose and optimise a list** under points budgets, category percentages, unit limits, general/BSB/wizard requirements and army-composition rules.
2. **Understand the rules while deciding** — every weapon, option, special rule and magic item can change the decision, so looking up a rule must not cost the user their place in the list.

The best tools reduce context switching (rulebook/wiki/app), make legality visible without nagging, and keep the list readable on desktop and phone. In The Old World specifically, lists also have to be shared and printed for opponents and tournaments, so the reading/export view is part of the core product, not an afterthought.

## 2. Research sources

- The Old Warrior — *New Recruit vs Old World Builder* (2026): strengths/weaknesses comparison of the two main TOW builders. https://theoldwarrior.com/new-recruit-vs-old-world-builder-2/
- New Recruit changelog (2026): army-builder interaction patterns shipped by the community-standard builder. https://www.newrecruit.eu/changelog
- Warhammer Guild — *Best Warhammer Apps* (2026): what players expect from modern builders (real-time validation, printable output, speed, mobile). https://warhammerguild.com/guides/best-warhammer-apps
- BattleScribe product description and player reviews: long-standing expectations — legal-list flagging, clickable errors, readable roster output, favourites, Dropbox sync. https://battlescribeweb.j.layershift.co.uk/
- Nielsen Norman Group — *4 Principles to Reduce Cognitive Load in Forms* (2025): structure, transparency, clarity, support; progressive disclosure; timely error messages next to the field. https://www.nngroup.com/articles/4-principles-reduce-cognitive-load
- Nielsen Norman Group — *Progressive Disclosure*. https://www.nngroup.com/articles/progressive-disclosure
- Baymard Institute — *Usability Testing of Inline Form Validation*: live validation, avoid premature errors, positive validation. https://baymard.com/blog/inline-form-validation
- UXPin — *Filter UI and UX Design Best Practices*: combine search (known-item finding) and filters (discovery); searchable long lists. https://www.uxpin.com/studio/blog/filter-ui-and-ux

## 3. Competitor and heuristic findings

### What Old World Builder already does well (keep)

- Clean, minimalist Solarized interface with less on-screen noise than New Recruit.
- Persistent list sidebar: fast switching and comparing lists.
- Local-first storage, no account required.
- Strong validation logic and complete TOW datasets, including composition rules.
- Desktop side-by-side columns are a good model for list → unit → sub-detail.

### Friction points observed in the current app

1. **Fixed four-column desktop grid.** Every column was 25% wide. With only the home + editor columns open, two columns sat in the middle of a 1440px screen with two empty columns, while the unit panel was cramped into ~340px for stats, options and rules.
2. **Validation was easy to miss.** Errors appeared inline in sections and section headers showed point deficits, but there was no persistent summary of how many problems existed, no positive "list is valid" confirmation, and no single place to review/jump to all issues. The Old Warrior explicitly calls this OWB's biggest weakness versus New Recruit's visible warning system.
3. **Rule lookup was one-by-one and the embed was visually foreign.** Each rule had an eye icon that opened an iframe showing the external site's own header, breadcrumbs, copy/report buttons, blue links and — in dark mode — an inverted, hue-rotated page. There was no consistent typography, no page reference, no external-link escape hatch and a small fixed size. Comparing several rules or checking every special rule in a finished list meant opening/closing the same modal repeatedly.
4. **Adding units had no search.** Factions have 15–40+ entries; the Add screen was a long sorted list. New Recruit's unit search includes a clear button; our add screen now needs the same for mobile and desktop.
5. **List reading actions were hidden.** Print and Export lived in the three-dot header menu, while the bottom of the editor only offered Game view. Reading/exporting the list is a core loop, so it should be visible.
6. **Small selection bug in New list.** The faction `<select>` was uncontrolled with a hard-coded `"empire-of-man"` default, so changing game system/army could leave the visible selection out of sync with state. The composition select needed remounting when the army changes.
7. **Keyboard focus was effectively invisible.** Global CSS reset outlines to transparent without a `:focus-visible` replacement.
8. **Long unit pages had no bottom exit.** The column close button scrolls away; mobile has a fixed back arrow but desktop users at the bottom of a long unit sheet had no "Back to list" action.
9. **Rule links had generic accessible names.** Screen readers heard "Show description" for every rule without knowing which rule.
10. **Magic-item/option comparison is still one-at-a-time.** The new grouped rules reference covers special rules; grouped equipment/magic-item comparison is a natural next step.

## 4. Principles applied in this iteration

1. **Make legality continuously visible, not a one-time error dump.**
   Sticky status bar in the editor with a positive "List is valid" state or an error count; review dialog lists every issue (rules + point deficits) and jumps to the relevant section.
2. **Keep rule context one click away without losing the list.**
   Larger rules dialog with rule title, loading state, external "Open in new tab" fallback and accessible rule-specific labels; editor-level Rules Reference modal listing all unique special rules in the list with fetched descriptions and page references.
3. **Search before scrolling.**
   Instant accent-insensitive unit search in Add with clear button, no-results state, filtering across main units, mercenaries, allies and favourites; ally groups open automatically while searching.
4. **Use the screen the user actually has.**
   Desktop workspace columns are flexible and capped for readable measure, empty detail columns disappear, and columns expand into the available width. Mobile layout remains single-column.
5. **Put primary reading actions where the eye ends up.**
   Print / Export / Rules Reference buttons at the bottom of the editor; Back to list button at the bottom of the unit sheet.
6. **Progressive disclosure and clear defaults.**
   Keep the clean column structure, keep validation details behind the review dialog, keep rule descriptions behind the rules dialogs, and keep optional export/print options in existing menus.
7. **Accessibility is part of UX.**
   Visible `:focus-visible` outline on interactive elements, named rule buttons, `aria-live` validation status, labelled search input, larger responsive dialogs.
8. **Fix state bugs that break trust.**
   Controlled faction select and remount of composition select when switching army.

## 5. Changes applied

| # | Area | Change | Files |
| --- | --- | --- | --- |
| 1 | Desktop layout | Fluid capped columns; empty columns hidden; home sidebar fixed-width; detail panels wider | `src/App.css` |
| 2 | Validation | Sticky validation status bar (valid/error), issue count including point deficits, review dialog with jump-to-section | `src/pages/editor/Editor.jsx`, `Editor.css`, i18n |
| 3 | Rules reading | Rules Reference modal for the whole list (unique special rules + descriptions/page refs), shared `collectUniqueRules` util | `src/pages/editor/Editor.jsx`, `src/utils/list-rules.js`, `src/pages/print/Print.jsx` |
| 4 | Rule viewer | Native in-app rule renderer: fetches and sanitizes the external rule page HTML into Solarized-styled content (tables, lists, links, unit profiles), with title, page reference, external link and iframe fallback | `src/components/rules-index/*`, `src/utils/rule-content.js`, `src/state/rules-index.js` |
| 5 | Unit creation | Search in Select unit (accent-insensitive, clear button, no-results state, allies auto-expanded while searching, favourites filtered) | `src/pages/add/Add.jsx`, `Add.css`, i18n |
| 6 | List reading | Visible Print / Export / Rules Reference actions in editor; Back to list button in unit sheet | `src/pages/editor/Editor.jsx`, `Editor.css`, `src/pages/unit/Unit.jsx` |
| 7 | New list | Faction select controlled; composition select remounts on army change | `src/pages/new-list/NewList.jsx`, `src/components/select/Select.jsx` |
| 8 | Accessibility | Global `:focus-visible` ring | `src/App.css` |
| 9 | Tests | Unit tests for grouped rule collection/dedup/sorting and rule-content sanitizer helpers | `src/utils/list-rules.test.js`, `src/utils/rule-content.test.js` |
| 10 | Rule reading controls | Internal rule links open in the same modal, back history, A-/A+ text size persisted in `localStorage` | `src/components/rules-index/RulesIndex.jsx`, `RulesIndex.css`, `src/utils/rule-content.js` |

## 6. Deferred for the next iteration

- Grouped "show all descriptions" for equipment, options, magic items and lores (the special-rules version is implemented).
- List-level comparison/diff between two lists (e.g. two variants of the same army).
- Mobile swipe actions on unit rows (duplicate/delete) and larger touch targets.
- Compact mobile roster header that stays sticky while scrolling; collapsed option groups showing nested error icons.
- Export split view with live preview (currently preview is behind an expandable on Export and full preview on Print).
- Unit image/search-by-miniature helper and spell-card PDF export.
- Offline-first data caching / shareable list links.
- Playing mode (Game view, Battle Tavern) and its UX study — explicitly out of scope for this iteration.
