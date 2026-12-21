# ADR 0012: Actionable validation messages

- **Status:** Accepted
- **Date:** 2026-12-21
- **Decision owner:** PexegoUva
- **Related:** `src/utils/validation.js`, `src/utils/validation-checks.js`, `src/utils/rules.js`, `src/components/validation-message/`, `src/pages/editor/Editor.jsx`, `src/i18n/*.json`

## Context

Validation errors were single generic sentences (for example, the Grand Melee 50% models rule or percentage point caps) that did not name the offending unit or section, show the current value against the limit, or say what action fixes the issue. The review dialog also showed point errors as a bare `80 pts too many`.

## Decision

1. Every validation error now carries structured data: the offending unit or section, current points or models, the limit, the excess, and the percentage where relevant.
2. Error objects gain optional `rule` and `fix` i18n message ids alongside `message`. `rule` explains the rule with the actual numbers; `fix` gives the concrete action (remove points/models or increase the list size).
3. Add `ValidationMessage` (`src/components/validation-message/`) rendering the title, rule explanation and fix in a compact three-level block. It replaces the plain `ErrorMessage` in the editor sections and the validation review dialog, and keeps the dialog items clickable to jump to their section.
4. Category point issues in the editor carry the section name, points, limit, percentage and needed list size, with dedicated `editor.validationPointsTooMany*` and `editor.validationPointsMissing*` keys.
5. `getMaxPercentData` and `getMinPercentData` expose the applied `percent` so the editor can show the rule and calculate the list size needed.

## Consequences

- Valid lists look unchanged; detail only appears when a rule fails.
- Validation checks keep their existing message ids and sections, so existing tests and list logic stay compatible.
- New validation rules should provide `rule` and `fix` keys and pass real values in the error object; missing keys simply hide those lines.

## Amendment (2026-12-21)

- `src/utils/list-validation.js` centralises the combined list validation (rule checks plus category point issues). The editor and the home list both use it, and every army list on the home screen shows a compact `Valid` / `N issues` status line with the matching check or error icon.
