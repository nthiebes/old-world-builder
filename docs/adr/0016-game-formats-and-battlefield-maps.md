# ADR 0016: Game formats and battlefield maps

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decision owner:** PexegoUva
- **Related:** `src/pages/game-view/GameView.jsx`, `src/pages/game-view/BattlefieldMap.jsx`, `src/utils/game-session.js`, `src/utils/game-maps.js`, `docs/adr/0014-game-view-session-and-casualty-tracking.md`, `docs/adr/0015-game-view-hierarchy-undo-and-table-mode.md`

## Context

The game view could select a game type and track turns, casualties and victory points, but a new game always kept the current format and there was no way to choose a battlefield layout or see the table and terrain assumptions during play.

Two references define competitive play:

- Games Workshop's **The Old World – Matched Play Guide** (including *The Field of Battle* battlefield preparation) and the Warhammer World Grand Tournament 2026 pack use the standard 48 × 72 in table.
- The **Old World Federation Infopack 2026.11.0** fixes the table sizes (Fullsize 48 × 72 in, BattleMarch 36 × 48 in), pre-set terrain rules (max 12 in at the widest point, min 2 in, at least 9 in from the centre — 6 in for BattleMarch 150 — 3 in between elements and 4 in from the edge), and recommended terrain element sizes. Its Table Layouts Library and BattleMarch Table Layouts Library collect event layouts. GW does not publish a universal terrain layout library.

## Decision

1. Add **Old World Federation** as a game type using the existing Matched Play victory points and six fixed rounds, alongside the existing Warhammer: The Old World, Matched Play and Battle March types.
2. Replace the inline new-game confirmation with a **New game** dialog that chooses the format, the battlefield map and the first turn. It keeps the imported opponent list, matching the existing reset behaviour.
3. Add a catalog of original practice layouts for the standard 48 × 72 in table and the BattleMarch 36 × 48 in table. Every layout uses the OWF recommended terrain sizes and is checked by tests against the OWF terrain limits. The map is persisted in the game session (`mapId`), restored by undo/history and validated whenever the session is normalized or the format changes.
4. Select the map in game settings and start-game setup, with an SVG schematic (showing the OWF centre clearance for OWF formats), terrain legend, table size, referenced limits and links to the GW and OWF reference documents. OWF map libraries remain external links; the built-in maps are labelled as practice layouts rather than official maps.
5. Show the active format, map name and table size in the game header, provide a collapsible battlefield panel during play, and include the map in the copied/shared battle summary.

## Consequences

- Old saved sessions without `mapId` resolve to the default layout for their game type.
- Changing format or map is undoable through the existing history, and changing to a format that cannot use the current map switches to that format's default map.
- Map data and OWF terrain validation are pure logic in `src/utils/game-maps.js` with Vitest coverage in `src/utils/game-maps.test.js`.
- The repo stores only layout geometry and dimension facts, no rule text or copied event maps; the UI links out to the Matched Play Guide, Grand Tournament 2026 pack, OWF Infopack and OWF map libraries.
