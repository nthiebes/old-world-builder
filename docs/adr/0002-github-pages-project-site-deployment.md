# ADR 0002: GitHub Pages project-site deployment

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decision owner:** PexegoUva
- **Related:** `vite.config.js`, `src/utils/fetcher.js`, `src/App.jsx`, `public/manifest.json`, `.github/workflows/deploy.yml`, `scripts/build-404.js`, `gh-pages` branch

## Context

The fork should be publicly deployed on GitHub Pages like the PexegoUva News Digest, without using the upstream custom domain (`old-world-builder.com`, owned by the upstream project). This repo is a fork under `PexegoUva/old-world-builder-pexegouva`, so GitHub Pages serves it as a **project site** under `/old-world-builder-pexegouva/`, not at the domain root.

A Vite SPA with `BrowserRouter` breaks under a subpath unless asset URLs, runtime `fetch` URLs, router links and deep-link fallbacks are all base-path aware. The upstream repo also ships `public/CNAME` pointing at `old-world-builder.com` and a GitHub Pages 404 redirect page.

## Decision

1. `vite.config.js` derives `base` from `GITHUB_REPOSITORY` when running in GitHub Actions (`/<repo>/`) and defaults to `/` locally; `VITE_BASE_PATH` overrides it.
2. Runtime URLs use Vite's base path: `BrowserRouter basename={BASE_URL}` (without trailing slash), `fetcher` default `baseUrl = import.meta.env.BASE_URL`, and dataset download links prefix `BASE_URL`. No hardcoded leading-slash public URLs in app code.
3. `public/manifest.json` uses relative icon paths and `./` scope/start URL; `public/CNAME` and the old `public/404.html` are removed. `scripts/build-404.js` (run by `yarn build` and `yarn verify`) copies the built `index.html` to `build/404.html` and writes `build/.nojekyll` so GitHub Pages serves the SPA for deep links.
4. `.github/workflows/deploy.yml` builds on push to `main` (and manual dispatch), runs `yarn verify`, and force-pushes `build/` to the `gh-pages` branch. GitHub Pages serves the project site from `gh-pages` (auto-enabled when the branch first appeared, so no admin Pages API setup is needed).
5. Theme colors in the web manifest and HTML meta tags use the Solarized background (`#002b36`).

## Consequences

- The site is available at `https://pexegouva.github.io/old-world-builder-pexegouva/` with working deep links and datasets.
- Canonical URLs, `og:url`, export/print footers and `public/sitemap.xml` point at the fork's GitHub Pages URL. Dropbox redirects originally pointed at `old-world-builder.com` because the upstream app could not redirect to the project site; ADR 0009 replaces them with the fork's own Dropbox app and a base-path-aware redirect URI.
- External rule pages still load at runtime from `tow.whfb.app` / `renegade-rules.old-world-builder.com` (native renderer with iframe fallback).
