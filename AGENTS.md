# AGENTS.md

How to work in this personal fork of Old World Builder. Read this before changing code or data. `CLAUDE.md` remains the reference for the upstream app layout and conventions; this file adds the fork's workflow, ownership boundaries, deployment and theme rules.

## Project

Old World Builder is an army list builder for Warhammer: The Old World: a client-only React PWA (no backend). Lists live in `localStorage`, with optional Dropbox sync. This fork is deployed on GitHub Pages at `https://pexegouva.github.io/old-world-builder-pexegouva/`.

Rules text is **not** stored in this repository. Datasets hold unit names, points, options, composition limits and magic items; rule descriptions are loaded at runtime from external sites (`tow.whfb.app` and `renegade-rules.old-world-builder.com`). Never add Games Workshop rule text to this repo.

## Commands

Package manager: **Yarn 4** (Corepack, `packageManager` in `package.json`, `nodeLinker: node-modules`). Run `corepack enable` once if `yarn --version` is not 4.x.

```bash
yarn dev              # Vite dev server (http://localhost:5173)
yarn test --run       # Vitest, single run
yarn verify           # yarn test --run && yarn build  (must pass before any commit)
yarn build            # production build into build/, then copies index.html to build/404.html
yarn preview          # preview the production build
npx prettier --write <files>  # formatting (Prettier config in .prettierrc)
```

CI (`.github/workflows/ci.yml`) runs `yarn verify` on PRs to `main`. Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs `yarn verify` and force-pushes `build/` (including `.nojekyll`) to the `gh-pages` branch, served by GitHub Pages.

## Layout

- `src/App.jsx`: all routes. Mobile and desktop use separate route trees (`max-width: 1279px`); add a route to both. `BrowserRouter` takes the Vite base path as `basename`.
- `src/pages/<name>/`: one folder per page (`Name.jsx`, `Name.css`, `index.js`).
- `src/state/`: Redux slices (`lists`, `army`, `items`, `errors`, `rulesIndex`, `settings`, `login`).
- `src/utils/`: domain logic: `points.js`, `validation.js` + `validation-checks.js`, `rules.js` (per-army/composition category limits), `army.js`, `unit.jsx`, `list.js`, `magic-item-limitations.js`, `dropbox-auth-and-synchronization.js`.
- `src/assets/the-old-world.json`: game-system manifest (armies, `armyComposition` options, allowed `items` categories, `allies`, `mercenaries`, optional `versions`).
- `public/games/the-old-world/<army-id>.json`: unit datasets (`characters`, `core`, `special`, `rare`, `mercenaries`, `allies`). `magic-items.json` holds magic items. These are fetched at runtime, not bundled. `public/games/the-old-world/1.5/` and `public/games/warhammer-fantasy/` hold older datasets.
- `src/components/rules-index/rules-index-export.json`: rule name → external URL, book page and (for ~590 entries) unit stat profiles (`stats`, `troopType`). `rules-map.js` resolves names/synonyms. `RulesIndex.jsx` renders external rule pages natively through `src/utils/rule-content.js` (sanitized HTML, internal navigation/history and text-size controls), with an iframe fallback; `src/utils/rule-descriptions.js` fetches description text from `tow.whfb.app`. `src/utils/list-rules.js` groups unique special rules for the Rules Reference and Print views.
- `src/i18n/*.json`: UI strings for en, de, fr, es, it, pl, cn.
- `src/pages/changelog/Changelog.jsx`: user-facing release notes ("What's new?") rendered from `changelog.changeN` i18n keys.
- `docs/datasets.md`: dataset JSON format reference.
- `docs/adr/`: fork architecture decisions (read before changing hosting, theme, rule viewer or ownership boundaries).
- `docs/ux/`: UX research notes and implemented/deferred list-building improvements.
- `.opencode/skills/humanizer/`: prose editing pass for reader-facing copy.

## Ownership contract

Keep changes inside the boundary of the task, the same principle the PexegoUva news site uses (templates/app own presentation, data files own content, executable checks guard the boundary):

| Area | Paths | Who edits |
| --- | --- | --- |
| Army content / rules data | `public/games/**`, `src/assets/the-old-world.json`, `src/assets/lores-of-magic-with-spells.json`, `src/components/rules-index/rules-index-export.json`, `renegade-rules-export.json`, `renegade-rules-map.json` | Content/data edits only |
| App and presentation | `src/**` (JSX, CSS, utils, state, i18n), `index.html`, `public/manifest.json`, `vite.config.js` | UI/feature edits only |
| Generated output | `build/**` (including generated `build/404.html` and `.nojekyll`), `gh-pages` branch | Never hand-edit; produced by `yarn build` / CI |
| Docs and decisions | `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/**` | Update when workflow, architecture or data format changes |

- A data task (points, units, composition limits, magic items) updates the dataset/rule files and tests, and does **not** touch presentation (`src/**/*.css`, components, router, theme).
- A presentation/feature task does **not** rewrite army datasets unless the feature requires a schema field; call the schema change out explicitly.
- Rule names, IDs and i18n keys are contracts: never translate or rename IDs, keys, links or facts. Keep IDs kebab-case and unique.
- Localized fields use `name_<lang>` with `name_en` required as fallback. Every new user-facing string key goes into **all seven** `src/i18n/*.json` files (English placeholder is fine). Changelog entries go in `src/pages/changelog/Changelog.jsx` with keys added to all languages.
- Changing dataset files requires bumping `version` in `package.json`: fetches append `?v=<version>` so the browser/service worker picks up new data.
- Unit stats are looked up by name in `rules-index-export.json` (`getUnitRuleData`), not read from the army dataset. Adding or renaming a unit requires a matching stats entry or the unit renders without a profile.
- Keep the custom data format backwards compatible: users can load custom systems/datasets (`owb.systems` and `owb.datasets` in `localStorage`, `src/utils/game-systems.js`).
- Canonical URLs, `og:url`, export/print footers and the sitemap point at the fork's GitHub Pages URL. Dropbox login and sync use the fork's own Dropbox app (ADR 0009): the app key comes from the `VITE_DROPBOX_CLIENT_ID` repository variable, passed to `yarn verify` in both workflows, and the redirect URI is built from `window.location.origin` + `import.meta.env.BASE_URL` and must match a URI registered on that app.

## Verification is executable

- Every change must pass `yarn verify` (tests + production build) before it is committed; CI enforces the same on PRs.
- Pure logic changes in `src/utils/*` need/update Vitest tests next to the file (`*.test.js`). Run `yarn test --run src/utils/<name>.test.js`.
- UI changes: check the production build and, when possible, the deployed site at desktop and narrow widths before calling the task done.
- Never work around a failing check by weakening the test, changing CI, or hand-editing generated output.

## Deployment rules

- GitHub Pages serves a **project site** under the repo name. In GitHub Actions the base path is `/old-world-builder-pexegouva/`; use `import.meta.env.BASE_URL` for any runtime URL (default in `src/utils/fetcher.js`, router `basename`, data download links). Do not hardcode leading-slash public URLs.
- `build/404.html` is a copy of the built `index.html` and `build/.nojekyll` is written by `scripts/build-404.js` (run by `yarn build` and `yarn verify`), so BrowserRouter deep links work on GitHub Pages. The deploy workflow publishes `build/` to the `gh-pages` branch, which is the Pages source.
- `public/CNAME` is intentionally absent; do not re-add it (upstream owns `old-world-builder.com`).
- `VITE_DROPBOX_CLIENT_ID` is a GitHub Actions repository variable passed into the build; for local development set it in `.env.local`. The Dropbox app must have `https://pexegouva.github.io/old-world-builder-pexegouva/` and `http://localhost:5173/` registered as redirect URIs.
- External rule pages remain external (`tow.whfb.app`, `renegade-rules.old-world-builder.com`). The rule viewer fetches and sanitizes `tow.whfb.app` content at runtime and falls back to an iframe for other hosts; it needs network access and must never commit rule text.

## Theme rules

- Color schemes are explicit classes on `<html>`: `light` (default `:root`), `dark` (`.dark`), and `solarized` (`.solarized`, the Solarized Dark palette shared with the PexegoUva News Digest). The app defaults to the original `dark` scheme; users can pick any scheme (or `auto`) in Settings.
- All colors go through the CSS variables at the top of `src/App.css`. Do not put raw hex colors in component CSS; if a new token is needed, add it to `:root`, `:root.dark` and `:root.solarized` (and add matching `.dark`/`.solarized` selectors wherever component CSS targets dark mode).
- Print styles (`Print.css`) intentionally stay white/ink for paper.
- See `docs/adr/0008-theme-options-original-light-dark-and-solarized.md` (supersedes the palette part of ADR 0003).


## Changelog and release notes

Every user-facing change must be recorded in the "What's new?" page:

1. Add an entry to `src/pages/changelog/Changelog.jsx` (newest release first) using the existing shape: `<h3>vX.Y</h3>`, a `<FormattedDate>`, and `<ul className="changelog__list">` with `<FormattedMessage id="changelog.changeN" />` items. Use `b`/`a` values for inline markup, as the existing entries do.
2. Add the new `changelog.changeN` key (continuing the numeric sequence) to **all seven** `src/i18n/*.json` files. English placeholder copy is acceptable, but keep keys consistent.
3. Bump `version` in `package.json` when cutting a release that adds changelog entries. This also busts the versioned rule-description cache.
4. Keep entries factual and user-facing: describe what changed, not internal implementation details. Credit the original project and license where relevant.
5. Record major UX/architecture decisions in `docs/adr/` (and UX research in `docs/ux/`) and link them from `AGENTS.md`/README when they affect future agent work.

## Prose

Reader-facing prose (changelog entries, help/about copy, README/docs changes) gets a Humanizer pass using `.opencode/skills/humanizer/SKILL.md`: text only, never altering schema fields, IDs, links, quotes, facts, numbers or dates.
