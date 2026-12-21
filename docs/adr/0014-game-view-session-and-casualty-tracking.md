# ADR 0014: Game view sessions, opponent lists and casualty tracking

- **Status:** Accepted
- **Date:** 2026-12-21
- **Decision owner:** PexegoUva
- **Related:** `src/pages/game-view/GameView.jsx`, `src/utils/game-session.js`, `src/utils/spell-types.json`, `docs/adr/0005-list-building-and-rules-reading-ux.md`

## Context

The game view only showed a flat, read-only copy of the player's own list with an optional victory point counter per unit. It could not collapse categories, import the opponent's list, track casualties across turns, choose a game format or surface phase-specific reminders.

The rules for victory points and turn structure were checked against the Warhammer: The Old World online rules index (`tow.whfb.app`):

- Dead or Fled: destroyed or fled off the battlefield = 100% of the unit's points; fleeing at the end of the battle or reduced to 25% or less = 50% rounding fractions up (Rulebook p. 286, Matched Play Guide p. 19).
- General and Battle Standard Bearer bonuses: 100 and 50 VP in Warhammer Battles and Matched Play; 50 and 25 VP in Battle March, where captured standards are also 25 VP.
- Game length: six rounds in standard and fixed-limit Matched Play games; five rounds in Battle March.
- Turns: Strategy (Start of Turn, Command, Conjuration, Rally Fleeing Troops), Movement (Declare Charges & Charge Reactions, Charge Moves, Compulsory Moves, Remaining Moves), Shooting and Combat. Enchantment and Hex spells are cast in Strategy, Conveyance in Movement, Magic Missile and Magical Vortex in Shooting, and Assailment in Combat.
- Impetuous units must make a Leadership test in the Declare Charges & Charge Reactions sub-phase when able to declare a charge.

## Decision

1. Make each game-view unit category collapsible with an accessible button (`aria-expanded`) and keep the existing list filters.
2. Keep a per-list game session in `localStorage` (`owb.gameSessions`) with the selected game format, round, active side, phase, casualties, score inputs and imported opponent list. Sessions are persisted separately from saved lists so exports and Dropbox list sync stay untouched.
3. Allow importing an opponent list from an exported `.owb.json` file. Opponent units use the same collapsible sections, rules links, stats and casualty controls, but cannot be edited from the game view.
4. Track casualties per side as exclusive statuses: Dead/Fled (100% points), Fleeing and ≤25% (50% rounding up). A unit may also record dead detachment models. Marking a casualty records the current turn number, giving a by-turn breakdown while statuses carry forward across turns.
5. Compute victory points for both sides from the opposing list's casualties plus General/BSB bonuses, captured standards and scenario points, using the selected game format's values.
6. Add a game-format selector with round and turn tracking, phase tabs, previous/next phase controls, a new-game reset and per-phase step checklists.
7. Derive phase reminders from the active side's list:
   - selected generated spells grouped by the phase in which their type is cast, using a static spell-type map generated from the public rules index metadata;
   - Impetuous units in the Movement phase with the Impetuous rule link;
   - units marked as fleeing in Strategy and Movement;
   - units with missile weapons in Shooting.
8. Keep the existing `Show victory points` filter as the gate for casualty controls and the score cards, with it enabled by default for new settings; show a hint when it is disabled.

## Consequences

- Game sessions survive reloads and can be started again without clearing the imported opponent list.
- The spell-type map contains only spell names and types (no rule text), preserving the repository's rule-data boundary.
- New pure logic lives in `src/utils/game-session.js` and is covered by `src/utils/game-session.test.js`.
- Scenario-specific end conditions other than the standard round count (conceding, time limit, break point) are not automated; the phase controls can simply be stopped at any point.
- Battle March treasure troves and strategic landmark bonuses can be entered through the scenario points field.
