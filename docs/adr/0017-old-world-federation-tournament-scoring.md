# ADR 0017: Old World Federation tournament scoring

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decision owner:** PexegoUva
- **Related:** `src/utils/game-session.js`, `src/pages/game-view/GameView.jsx`, `docs/adr/0016-game-formats-and-battlefield-maps.md`

## Context

The game view calculated Victory Points and their difference, but the Old World Federation formats use their own tournament point (TP) scale based on the final delta of Victory Points (ΔVP). The Infopack 2026.11.0 defines two bands:

- Regional Series, Grand Prix, Finals and Online World Series: ΔVP 0–300 is a draw (3–3 TP), 301–750 a minor victory (4–2 TP), 751–1400 a resounding victory (5–1 TP) and 1401+ a crushing victory (6–0 TP).
- BattleMarch 150: ΔVP 0–100 is a draw (3–3 TP), 101–300 a minor victory (4–2 TP), 301–750 a resounding victory (5–1 TP) and 751+ a crushing victory (6–0 TP).

Game Victory Points still follow the Matched Play Guide. Terrain and table layouts affect the battlefield, not the VP calculation itself.

## Decision

1. Add pure OWF scoring data and `getOwfTournamentResult` logic in `src/utils/game-session.js`, keyed by game type: standard OWF bands for `old-world-federation` and BattleMarch 150 bands for `battle-march`. Other formats return `null` and keep their existing score display.
2. Show the live OWF result category and both players' TP in the scorebar, the expanded score details (including a collapsible ΔVP scale) and the battle summary, and include the result in copied/shared summaries.
3. Cover the band boundaries and sign handling in `src/utils/game-session.test.js`.

## Consequences

- OWF result categories update live as Victory Points, casualties, banners or scenario points change.
- The scoring does not automate scenario break conditions or penalties; those remain manual/modelled through the existing scenario points field.
- The two OWF formats have separate band thresholds while sharing the same Victory Point inputs.
