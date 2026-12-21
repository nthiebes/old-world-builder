# ADR 0013: Reliable Dropbox synchronization

- **Status:** Accepted
- **Date:** 2026-12-21
- **Decision owner:** PexegoUva
- **Related:** `src/utils/dropbox-auth-and-synchronization.js`, `src/utils/sync-state.js`, `src/App.jsx`, `src/state/settings.js`, `src/components/page/Header.jsx`, `src/pages/import/Import.jsx`, `src/pages/duplicate-list/DuplicateList.jsx`, `src/pages/editor/Editor.jsx`

## Context

Two devices connected to the same Dropbox app were not synchronizing. Several causes were found:

- Automatic sync was off by default and nothing synced when opening the app or returning to it.
- The sync decision compared wall-clock timestamps across devices, could silently overwrite unsynced local edits, and could treat a change made within the same second as already synced.
- Importing a list, duplicating a list and deleting a list from the editor did not update `lastChanged`, so those changes were never uploaded.
- Uploading data and the sync marker ran in parallel (and in the wrong order), a failed reader left the module `isSyncing` flag stuck, and any network error logged the user out.

## Decision

1. Add `src/utils/sync-state.js` with `getSyncDecision({ settings, remoteRevision })`. Local changes are detected by comparing `lastChanged` with `lastSynced` (same device, no cross-device clock comparison); remote changes are detected by comparing the remote `owb-sync.txt` content with `syncRevision` (falling back to legacy `lastSynced`). Both sides changed since the last sync yields a conflict.
2. Upload the data file first, then the sync marker, using the marker content as an opaque revision string. On upload/download, store `lastChanged`, `lastSynced` and `syncRevision` as local values so the header dirty indicator and next decisions are accurate. All new timestamps use `toISOString()`.
3. Trigger sync when the app loads with stored tokens, when it becomes visible again, when the window regains focus, and every 30 seconds when automatic synchronization is enabled (now the default). Clean up the interval when the setting is turned off.
4. Mark imports, duplicated lists and deleted lists as local changes so they upload.
5. Keep the user logged in on non-authentication errors (show the sync error indicator); only clear tokens and restart auth on 400/401 responses. Add reader error handlers and reset `isSyncing` on every path.

## Consequences

- Opening or returning to the app pulls remote changes; local edits upload on the next sync.
- Concurrent edits on two devices show the existing conflict dialog instead of silently overwriting one side.
- The first sync after this update migrates legacy settings automatically because `syncRevision` falls back to `lastSynced`.
