# ADR 0006: Native rule viewer instead of the external iframe

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision owner:** PexegoUva
- **Related:** ADR 0005, `src/components/rules-index/RulesIndex.jsx`, `src/utils/rule-content.js`, `docs/ux/list-building-ui-ux-study.md`

## Context

The eye icon on rules opened an `<iframe>` pointing at `tow.whfb.app/...?minimal=true`. Even with `minimal=true`, that page brings its own header ("Back", source banner), breadcrumbs, copy/report buttons, typography, blue link colors and layout. In the app's Solarized Dark theme we compensated with `filter: invert(1) hue-rotate(175deg)`, which produced a foreign-looking inverted page inside a modal, with an inner scrollbar and no clear page reference or escape hatch.

The repo must not store Games Workshop rule text. Fetching the public rule page at runtime and rendering it in the app keeps the rules external while removing the visual mismatch.

## Decision

1. Add `src/utils/rule-content.js` which fetches the external rule URL at runtime, parses the returned HTML with `DOMParser`, keeps only the `<main>` content, removes site chrome (`.minimal-source`, `.page-actions`, `.breadcrumb__wrapper`, `.cross-reference`, `.entry-nav`, `.additional-links`, `.page-title`, scripts/styles/svg/buttons) and serializes an allowlist of semantic tags.
2. The serializer:
   - escapes all text and attribute values;
   - rejects unsafe link schemes (`javascript:`, `data:`) and resolves safe links to absolute http(s) URLs opening in a new tab;
   - whitelists only a small set of semantic class names so external CSS classes cannot collide with the app's own classes;
   - keeps table `colspan`/`rowspan` as digits.
3. `RulesIndex.jsx` renders the sanitized content natively inside the existing dialog with the rule title, page reference and "Open in new tab" link. Content is cached in memory per URL. If fetching/parsing fails (e.g. CORS or a non-`tow.whfb.app` host such as renegade rules), it falls back to the previous iframe behavior.
4. Style the rendered content with the app's Solarized CSS variables (headings, paragraphs, lists, tables, links, unit profile details) instead of an iframe filter. No rule text is committed to the repository.

## Consequences

- Rule lookups now match the app's typography, colors, spacing and dark/light themes; tables and lists render as native UI; the modal has a readable title and page reference; external navigation remains available.
- A malicious or changed upstream page cannot inject scripts or event handlers because only allowlisted tags/attributes are serialized.
- Hosts that block CORS still work via the iframe fallback.
- Internal links inside the rendered content currently open the external rules site in a new tab; opening them in the same modal is a possible follow-up.
