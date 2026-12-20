# ADR 0003: Solarized theme

- **Status:** Superseded by ADR 0008 for palette and color-scheme options
- **Date:** 2026-12-19
- **Decision owner:** PexegoUva
- **Related:** `src/App.css`, `src/components/button/Button.css`, `src/components/dialog/Dialog.css`, `src/index.jsx`, `src/state/settings.js`, PexegoUva News Digest `assets/site.css`

## Context

The fork should visually match the PexegoUva News Digest, which uses a Solarized Dark palette (base03 `#002b36`, base02 `#073642`, cyan `#43c6bb`, etc. — see the news site's tokens). Old World Builder uses its own parchment light theme and a dark variant, driven mostly by CSS variables in `src/App.css`.

## Decision

1. Define the fork palette on the same CSS variable names in `src/App.css`:
   - `:root` (light setting) = Solarized Light: base3 background `#fdf6e3`, base02 headline `#073642`, base01 body text `#586e75`.
   - `:root.dark` = Solarized Dark matching the news digest: base03 background `#002b36`, base02 surfaces `#073642`, text `#c8d2cf`, muted `#93a1a1`, cyan accent `#43c6bb` (plus `#f47c79` red, `#9eb132` green, `#0d4758` surface-3).
2. Add `--color-button-font` so primary buttons keep contrast on Solarized cyan/teal in both schemes.
3. Components consume tokens only. Replace the last hardcoded non-token dialog background with variables. The rule iframe keeps its existing invert/light background trick; print CSS remains paper-white on purpose.
4. Default the app to the dark scheme: `settings.colorScheme` defaults to `"dark"` and `src/index.jsx` uses dark when no scheme is stored. Existing `auto` / `light` / `dark` settings continue to work.
5. Web manifest and HTML `theme-color` use `#002b36`.

## Consequences

- The app opens in the same Solarized Dark look as the news digest; users can still switch to Solarized Light or follow the OS setting.
- Future components should add tokens to both `:root` and `:root.dark` instead of hardcoding colors.
