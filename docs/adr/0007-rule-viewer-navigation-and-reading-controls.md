# ADR 0007: Rule viewer navigation, history and reading controls

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision owner:** PexegoUva
- **Related:** ADR 0006, `src/components/rules-index/RulesIndex.jsx`, `src/utils/rule-content.js`, `docs/ux/list-building-ui-ux-study.md`

## Context

ADR 0006 replaced the external iframe with a native sanitized renderer, but links inside a rule still opened `tow.whfb.app` in a new tab, there was no way back after following one, and the rendered text size was fixed. Rules often reference other rules (for example Stubborn links to Break test, Falling Back in Good Order and Unit Strength), so reading should behave like an in-app reference rather than a one-way exit.

## Decision

1. `fetchRuleContent(url)` now returns `{ html, title, pageRef }`. The title is read from `#page-title` (falling back to `.page-title` without the page actions), and `pageRef` is read from `.page-reference`; results stay cached in memory per URL.
2. `RulesIndex` keeps local viewing state (`viewedUrl`, `viewedLabel`, `viewedPageRef`, `history`) seeded from the Redux `activeRule`/`activeRuleLabel`. Opening a rule resets that state.
3. Clicks inside the rendered content are delegated: links to `tow.whfb.app` are intercepted, normalized to `?minimal=true` and opened in the same modal, pushing the previous rule onto a history stack. Links to other hosts keep their new-tab behavior.
4. A Back button appears in the rule header whenever history is non-empty and restores the previous URL, label and page reference.
5. Text size is controlled by A-/A+ buttons with four steps (`0.9`, `1`, `1.15`, `1.3` rem), applied as an inline base font size on the content and persisted in `localStorage` under `owb.ruleTextSize` (default step 1). Content CSS uses `em` units so headings, tables and profile details scale together.
6. The iframe fallback remains for hosts that block CORS/fetch (for example renegade rules) or if native parsing fails.

## Consequences

- Readers can follow cross-references and come back without leaving the list context; the rule header always reflects the current page title and book page.
- Text size is a per-device reading preference and scales the entire rule content, not the modal chrome.
- Changelog release `v2.6` records the fork's changes on the "What's new?" page, and `AGENTS.md` defines the changelog convention for future agent work.
