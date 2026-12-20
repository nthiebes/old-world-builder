# ADR 0009: Dedicated Dropbox app and fork-scoped OAuth redirect

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision owner:** PexegoUva
- **Related:** ADR 0002, ADR 0004, `src/utils/dropbox-auth-and-synchronization.js`, `src/utils/dropbox-auth-and-synchronization.test.js`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`

## Context

The fork inherited upstream's Dropbox app key and hardcoded `https://old-world-builder.com/` in the login redirect, token exchange and sync error fallback. Dropbox only redirects to URIs registered on the app, so sign-in left this site for upstream and the fork never received the authorization code or token. `localStorage` is isolated by origin as well.

## Decision

1. Use a Dropbox scoped app dedicated to the fork. Read its app key from `VITE_DROPBOX_CLIENT_ID`: as a GitHub Actions repository variable passed to `yarn verify` in `ci.yml` and `deploy.yml`, and from `.env.local` in local development. No client secret goes into the client bundle.
2. Register these redirect URIs on the Dropbox app:
   - `https://pexegouva.github.io/old-world-builder-pexegouva/`
   - `http://localhost:5173/` for local development
3. Build the redirect URI as `${window.location.origin}${import.meta.env.BASE_URL}` and use it for `getAuthenticationUrl`, `getAccessTokenFromCode` and the sync error fallback.
4. Keep the remote file paths `/owb-data.json` and `/owb-sync.txt`.

## Consequences

- Dropbox sign-in returns to the fork's base URL and the session stays on this origin.
- Any additional deployment origin or base path needs a matching redirect URI in the Dropbox app console.
- CI and deploy builds need the repository variable; local Dropbox login needs `.env.local`.
