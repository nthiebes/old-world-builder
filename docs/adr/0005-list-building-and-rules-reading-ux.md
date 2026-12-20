# ADR 0005: List-building and rules-reading UX improvements

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision owner:** PexegoUva
- **Related:** `docs/ux/list-building-ui-ux-study.md`, `src/pages/editor/Editor.jsx`, `src/pages/add/Add.jsx`, `src/components/rules-index/`, `src/App.css`

## Context

The fork's first UX iteration focuses on building and reading lists, not playing. A review of the current Old World Builder interface against competitor patterns (New Recruit, BattleScribe) and general form/search/accessibility guidance found five concrete problems: cramped fixed-width columns, validation that is easy to miss, one-by-one rule lookup, no unit search when adding units, and hidden reading/export actions.

The full research notes, sources, heuristic audit and deferred ideas are in [`docs/ux/list-building-ui-ux-study.md`](../ux/list-building-ui-ux-study.md).

## Decision

1. Make the desktop workspace use available width: flexible capped columns, hidden empty columns, and a fixed-width list sidebar.
2. Add a sticky validation status bar to the editor (positive valid state or issue count) and a review dialog that lists all issues, including point deficits, and scrolls to the affected section. Announce status changes with `aria-live="polite"`.
3. Add a list-level Rules Reference modal in the editor that collects unique special rules from units/detachments and fetches their descriptions using the existing rule-description cache; extract the shared `collectUniqueRules` helper so Print uses the same logic.
4. Improve the rule viewer modal: rule title, larger responsive iframe, loading reset on rule change, external link, and rule-specific accessible labels on rule buttons.
5. Add instant accent-insensitive unit search to the Add unit screen with clear button, no-results state, filtering across main units/mercenaries/allies/favourites, and auto-expanded ally groups while searching.
6. Surface Print, Export and Rules Reference actions at the bottom of the editor; add a Back to list action at the bottom of the unit sheet.
7. Fix the New list faction select to be controlled by state and remount the composition select when the army changes.
8. Restore visible keyboard focus with a global `:focus-visible` outline.
9. Add unit tests for `collectUniqueRules`.

## Consequences

- Users can see list status at a glance and jump to any problem; rules can be consulted without leaving the list; large factions are searchable; reading/export actions are discoverable.
- New i18n keys were added to all seven languages with English placeholders (per repo convention).
- Build and 75 tests pass; changes are scoped to presentation/UX and shared utility logic, with army datasets untouched.
- Play-mode UX (Game view, Battle Tavern) remains for the next iteration.
