# ADR 0001: Agent-ready ownership boundaries and executable checks

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decision owner:** PexegoUva
- **Related:** `AGENTS.md`, `CLAUDE.md`, `docs/datasets.md`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`

## Context

This is a personal fork of [nthiebes/old-world-builder](https://github.com/nthiebes/old-world-builder) meant to be developed with coding agents. The upstream repo already documents its dataset schema (`docs/datasets.md`) and layout (`CLAUDE.md`), but it has no explicit boundary between agent-editable data and presentation code, and no single executable check that every agent run must satisfy.

The PexegoUva News Digest solved the same problem with an ownership contract (templates own presentation, content files own data), a deterministic build check in CI, and ADRs recording decisions. This fork applies the same principles to a React PWA.

## Decision

1. **Ownership contract.** Army data lives in JSON files (`public/games/**`, `src/assets/the-old-world.json`, `src/assets/lores-of-magic-with-spells.json`, rules-index exports); presentation and behaviour live in `src/**`, `index.html`, `public/manifest.json` and `vite.config.js`; `build/**` is generated output and never edited by hand. Agents touch only the side the task belongs to and state any schema change explicitly.
2. **External rules boundary.** Rule descriptions are not stored in the repo; only names, external URLs, page references and unit stat profiles are. Agents must not add Games Workshop rule text.
3. **Executable verification.** `yarn verify` runs the Vitest suite and the production build (including generating `build/404.html`). CI runs it on every PR; the deploy workflow runs it before publishing. Pure logic changes add/update colocated `*.test.js` files.
4. **Decisions as ADRs.** Fork architecture changes (hosting, theme, ownership) are recorded in `docs/adr/`.
5. **Prose pass.** Reader-facing prose goes through the vendored Humanizer skill (`.opencode/skills/humanizer/SKILL.md`) as text-only editing.

## Consequences

- A data/points change cannot silently restyle the app, and a UI change cannot rewrite army data.
- Every commit has a single passing check that matches what CI and deploy run.
- New agents can start from `AGENTS.md` without reverse-engineering the app.
