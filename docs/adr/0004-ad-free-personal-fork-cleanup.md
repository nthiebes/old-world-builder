# ADR 0004: Ad-free personal fork cleanup

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision owner:** PexegoUva
- **Related:** `AGENTS.md`, `README.md`, `src/pages/home/Home.jsx`, `src/pages/about/About.jsx`, `src/pages/privacy/Privacy.jsx`, `src/index.jsx`, `vite.config.js`, `package.json`

## Context

The fork is a personal deployment, but upstream ships commercial and creator-operated integrations that do not belong in it:

- Home page "Partnerships" banners for Forg3d, Fantasywelt and MiniWarGaming Forge, with affiliate/referral links and locally bundled banner images.
- A PayPal donation section on the About page (`loadScript` PayPal SDK, hosted button and donation copy).
- Sentry error reporting to the upstream `booky`/`old-world-builder` project (runtime DSN, source-map upload plugin and CLI dependency) plus its privacy-policy entry and the old Piwik analytics block.
- Referral UTM parameters on the external rules-index URLs.
- Upstream `old-world-builder.com` canonical, `og:url`, export, print and sitemap URLs.

The project is licensed CC BY 4.0 and credits Nico Thiebes, game-icons.net (CC BY 3.0), Bobby D's community icons, the Discord community and the external rules index. Attribution and license notices must stay intact.

## Decision

1. Remove the Home "Partnerships" section, its four bundled banner assets, the `home__banner-*` CSS and the `home.sponsored`, `home.forg3d`, `home.fantasywelt` and `home.mwgForge` i18n keys from all seven languages. Remove the now-unused `useTimezone` helper.
2. Remove the About "Your support" heading, PayPal donation paragraph/button, `about.support`/`about.donation` keys, the `about__donation` stylesheet, the PayPal script loader helper and the obsolete `changelog.change10` donation entry/keys.
3. Remove Sentry from runtime, storage-full reporting, Vite config, `package.json`, `yarn.lock` and the privacy page. Remove the stale commented Piwik/Google Play privacy blocks and describe only the optional Dropbox connection.
4. Drop the `utm_source=owb&utm_medium=referral` tracking query from `tow.whfb.app` rule URLs.
5. Point canonical URLs, `og:url`, print/export footers and `public/sitemap.xml` at `https://pexegouva.github.io/old-world-builder-pexegouva/`.
6. Keep all creator, community, icon and license attribution (About credits, README credits and CC BY 4.0 license, license links in i18n/README). Keep the external rule iframes and Dropbox integration as functional features.

## Consequences

- The fork has no advertising, affiliate links, donation prompt, upstream analytics or third-party error reporting.
- `yarn.lock` drops the Sentry dependency tree; builds no longer upload source maps to upstream.
- Attribution and license notices remain visible in the About page and README.
- Dropbox sync still uses the upstream OAuth redirect and remains the one creator-owned external dependency; replacing it requires a separate Dropbox app.
