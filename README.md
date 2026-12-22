# Old World Builder (personal fork)

Personal fork of [nthiebes/old-world-builder](https://github.com/nthiebes/old-world-builder), deployed on GitHub Pages at **https://pexegouva.github.io/old-world-builder-pexegouva/**.

Fork changes:

- **Dedicated Dropbox app:** Dropbox login and sync use the fork's own Dropbox app through `VITE_DROPBOX_CLIENT_ID`, redirecting back to this site instead of upstream `old-world-builder.com`. Sync runs on app open/return and every 30 seconds by default, uses revision-based conflict detection and marks imported, duplicated and deleted lists as changed (see [ADR 0013](docs/adr/0013-reliable-dropbox-synchronization.md)).
- **Game view session:** collapsible unit sections, opponent list import with review, turn-by-turn casualty and victory point tracking, game format selection and phase reminders for spells and Impetuous units. The redesigned view adds a sticky round/turn/phase header with numbered stepper, persistent scorebar, undo and event history, compact status chips, battle summary export, wake-lock/vibration table options and a secondary Game setup dialog. A New game dialog chooses Matched Play or Old World Federation (plus the rulebook and Battle March formats) and a battlefield map, with OWF terrain limits, map references and the active map shown during play; OWF and Battle March also show the OWF tournament result and TP from ΔVP (see [ADR 0014](docs/adr/0014-game-view-session-and-casualty-tracking.md), [ADR 0015](docs/adr/0015-game-view-hierarchy-undo-and-table-mode.md), [ADR 0016](docs/adr/0016-game-formats-and-battlefield-maps.md) and [ADR 0017](docs/adr/0017-old-world-federation-tournament-scoring.md)).
- **Theme options:** the original Light and Dark palettes plus **Solarized Dark** (shared with the PexegoUva News Digest) selectable in Settings.
- **Fantasy faction icons and gallery:** 18 colour faction icons with thick outlines and glow, now the default set, selectable alongside the classic OWB and community sets in Settings and browsable at `/icons` (see [ADR 0010](docs/adr/0010-fantasy-faction-icons-and-icons-gallery.md)).
- **PexegoUva pixel title:** the header title is a glowing green pixel wordmark `Old World Builder` with a `by PexegoUva` tagline, matching the PexegoUva News Digest style, and page/app titles read `Old World Builder (by PexegoUva)` (see [ADR 0011](docs/adr/0011-pexegouva-pixel-title-wordmark.md)).
- **Actionable validation messages:** failed rules now show the offending unit or section, current values versus the limit, the rule behind it and the concrete fix, both in the editor sections and in the review dialog, and the home list shows each list's valid/issues status (see [ADR 0012](docs/adr/0012-actionable-validation-messages.md)).
- **Ad-free personal fork:** removed partnership banners, affiliate links, the PayPal donation prompt, upstream Sentry/Piwik reporting and referral UTM parameters. Creator credits, community credits and the CC BY 4.0 license are preserved.
- **UX iteration (building & reading lists):** sticky validation summary with jump-to-section review, searchable unit picker, list-wide Rules Reference modal, native sanitized rule viewer with in-modal rule navigation, back history and text-size controls, visible Print/Export actions, responsive desktop workspace and accessibility fixes. See [`docs/ux/list-building-ui-ux-study.md`](docs/ux/list-building-ui-ux-study.md) and [ADR 0005](docs/adr/0005-list-building-and-rules-reading-ux.md).
- GitHub Pages project-site hosting: base-path-aware assets/data/routes and a generated `404.html` SPA fallback.
- Agent-ready workflow: [`AGENTS.md`](AGENTS.md), architecture decisions in [`docs/adr/`](docs/adr/README.md), vendored Humanizer skill and an executable `yarn verify` gate (tests + build) run in CI and before deploy.

The original README follows.

---

The "Old World Builder" is an army builder for the [Games Workshop](https://www.games-workshop.com) tabletop game Warhammer: The Old World.

You can visit the site here: [old-world-builder.com](https://old-world-builder.com/)

## Development

Requires Node.js 22+ and Yarn 4 (enable with `corepack enable`).

```bash
yarn install
yarn dev       # local dev server
yarn verify    # tests + production build
```

For local Dropbox login, set `VITE_DROPBOX_CLIENT_ID` in `.env.local`.

Pushing to `main` deploys the built site to the `gh-pages` branch via `.github/workflows/deploy.yml`, served at GitHub Pages.

## Contribution

You can help to complete or translate missing or incomplete army datasets.

It is best to visit our [Discord](https://discord.gg/87nUyjUxTU) server beforehand.

More details can also be found on the [datasets editor](https://old-world-builder.com/datasets) page (outdated) and [custom datasets](https://old-world-builder.com/datasets) page.

[Datasets JSON documentation](https://github.com/nthiebes/old-world-builder/blob/main/docs/datasets.md)

If you'd like to work on a feature let's have a chat first in one of the open issues (or create a new one).

## Feedback

[Discord Server](https://discord.gg/87nUyjUxTU)

## Credits

Fantasy icons by game-icons.net (CC BY 3.0).

This web site is completely unofficial and in no way endorsed by Games Workshop Limited.

## License

This work is licensed under a [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) License.
