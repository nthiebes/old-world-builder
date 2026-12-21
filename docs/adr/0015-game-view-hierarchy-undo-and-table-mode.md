# ADR 0015: Game view hierarchy, undo and table mode

- **Status:** Accepted
- **Date:** 2026-12-21
- **Decision owner:** PexegoUva
- **Related:** `reports/UX de Tabletop Battles y Sigdex.md`, `src/pages/game-view/GameView.jsx`, `src/utils/game-session.js`, `src/utils/game-summary.js`, `docs/adr/0014-game-view-session-and-casualty-tracking.md`

## Context

The first game-view session iteration added collapsible unit sections, opponent list import, casualty tracking, game types, turns, phases and reminders. A UX study against Tabletop Battles, Sigdex, New Recruit and other tabletop companions found that the remaining problem was hierarchy: sequential phases were presented as tabs, the turn/round state was a low-contrast line, the score lived in a separate panel and changes had no undo or visible history.

## Decision

1. Replace the phase `role="tab"` controls with a numbered four-step stepper inside a sticky turn header. The header separates round, active player, turn number, phase, opponent-list state and a persistent compact scorebar with totals, difference, current-round casualties and a collapsible full breakdown. The document title also tracks round, active side and phase.
2. Make phase navigation explicit: the primary action names the next phase or turn (`Next: Shooting`), previous phase is secondary, and visited steps can be selected directly to review a phase.
3. Add persisted undo and an event history per game session:
   - each mutation stores the previous game snapshot without duplicating the opponent list; import/remove actions also store the previous opponent list;
   - undo restores the last snapshot and one-tap undo labels the action it will revert;
   - the history dialog lists events with time, round, active side and phase, filters by round/phase and can restore to before a chosen event;
   - history is capped at 50 entries.
4. Move game setup, opponent import/review, display filters, new game and table options into a secondary `Game` dialog. Importing or replacing an opponent list now shows a review step before confirmation.
5. Replace unit casualty toggles with status chips (Alive, ≤25%, Fleeing, Dead/Fled) that use icon, text, pressed state and color. Collapsed unit sections summarize counts by status.
6. Keep the phase reminders, list rules, stats and spell information but show them in the active phase panel before the army sections.
7. Add table-friendly options: screen wake lock while the game is active and not finished, and optional vibration on advances that respects `prefers-reduced-motion`. Both can be disabled in the Game dialog.
8. Add an automatic post-game battle summary with totals, difference, casualties by round and casualty lists for both sides, plus copy/share actions that require no account.
9. Keep the existing `localStorage` session store and document the changes in the changelog and 2.10 release notes.

## Consequences

- Mobile gets a fixed bottom action bar with previous/next phase, undo and history while the sticky header holds round/player, stepper and score; desktop keeps the same controls in the sticky header.
- Undo snapshots exclude the opponent list unless the action changed it, keeping `localStorage` growth bounded.
- Battle summary text is generated locally and shared via clipboard/Web Share; no login, sync or QR pairing was added.
- Pure logic for history, status counts, round grouping and summary data lives in `src/utils/game-session.js` and `src/utils/game-summary.js` with Vitest coverage.
