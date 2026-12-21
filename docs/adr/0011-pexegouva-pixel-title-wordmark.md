# ADR 0011: PexegoUva pixel wordmark for the app title

- **Status:** Accepted
- **Date:** 2026-12-21
- **Decision owner:** PexegoUva
- **Related:** `src/assets/owb-wordmark.svg`, `src/components/page/Header.jsx`, `src/components/page/Header.css`, `index.html`, `public/manifest.json`, `src/pages/*`

## Context

The fork's header showed the plain text title `Old World Builder`, while the PexegoUva brand uses a pixel-art glowing green wordmark with a small tagline (`PexegoUva news`) in the PexegoUva News Digest repository. The fork's app title should carry the `by PexegoUva` credit and share that visual language.

## Decision

1. Add `src/assets/owb-wordmark.svg`: a pixel-art wordmark `Old World Builder` with the tagline `by PexegoUva`, built from the same 5-column pixel glyphs, green gradient (`#c8ffdb` → `#2bdc76`) and glow filters as the news logo.
2. Render it in the main header whenever the headline is `Old World Builder`, keeping the existing home link and cloud sync controls. The logo scales to 44px tall on desktop and 38px on narrow screens.
3. Use `Old World Builder (by PexegoUva)` in document titles, page metadata and the web app manifest (`OWB by PexegoUva` as the short name). The header headline prop remains the `Old World Builder` sentinel.

## Consequences

- The header is image-based for the main title; its alt text carries `Old World Builder (by PexegoUva)` for assistive technology.
- The green glow is designed for the dark header bar used by all three themes.
- Future title changes touch the SVG wordmark and the `Old World Builder (by PexegoUva)` title strings; prose mentions of `Old World Builder` stay unchanged.
