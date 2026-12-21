# ADR 0010: Fantasy faction icons and Icons gallery

- **Status:** Accepted
- **Date:** 2026-12-21
- **Decision owner:** PexegoUva
- **Related:** `public/fantasy-icons/`, `src/utils/faction-icons.js`, `src/pages/icons/`, `src/pages/settings/Settings.jsx`, `src/state/settings.js`, `src/pages/home/Home.jsx`, `src/components/page/Header.jsx`, `src/components/page/Page.jsx`

## Context

The fork offered two faction icon sets: the monochrome classic OWB SVGs from game-icons.net and the community PNGs by Bobby D. Neither matched the bold, colourful, outlined fantasy game-icon style selected for the fork, and there was no page to browse the available icons.

## Decision

1. Add a third faction icon set in `public/fantasy-icons/<army>.webp`: 18 transparent 256×256 WebP icons in the bold cartoon fantasy style (thick black outlines, saturated gradients and glow wisps), one per Warhammer: The Old World faction.
2. Centralise icon lookup in `src/utils/faction-icons.js` (`FACTION_ICON_STYLES`, `getFactionIcon`), used by both the home list and the new gallery.
3. Make `fantasy` the default value of `factionIcons` for new settings while keeping `owb` and `community` selectable in Settings. Saved user settings are preserved.
4. Add an `/icons` page (mobile and desktop routes) with a style switcher and the 18 faction icons grouped by army group, linked from the main navigation, the footer and the sitemap. The gallery preview only; the active set is chosen in Settings.

## Consequences

- New users see the fantasy icons in their lists; existing users can switch to them in Settings or preview all three sets at `/icons`.
- `src/pages/home/Home.jsx` no longer hardcodes two icon directories; adding another style only touches `FACTION_ICON_STYLES` and the Settings radio group.
- The classic OWB icons still need the theme inversion class, while fantasy and community icons render as full-colour artwork.
- Icons are raster WebP assets (~30 KB each) and are copied by Vite from `public/` with the site base path.
