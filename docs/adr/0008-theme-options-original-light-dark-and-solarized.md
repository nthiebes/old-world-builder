# ADR 0008: Theme options — original Light/Dark plus Solarized Dark

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision owner:** PexegoUva
- **Related:** ADR 0003, `src/App.css`, `src/pages/settings/Settings.jsx`, `src/index.jsx`, `src/components/dialog/Dialog.css`

## Context

ADR 0003 replaced the app's original parchment Light theme and original Dark theme with Solarized Light/Solarized Dark and defaulted to Solarized Dark. That was useful for reviewing the fork, but Solarized should now be an optional color scheme rather than replacing the original themes.

## Decision

1. Restore the original `:root` (parchment Light) and `:root.dark` (original Dark) palettes from upstream, including the original button colors and dark dialog styling (`#111` background, `#999` border).
2. Move the Solarized Dark palette to its own `:root.solarized` block and use `.solarized` selectors wherever component CSS has dark-specific rules (inputs, selects, dialogs, home logo inversion, rule iframe fallback/spinner).
3. Add a fourth radio option in Settings: `Auto`, `Light`, `Dark`, and `Solarized Dark`. `colorScheme` supports `"auto" | "light" | "dark" | "solarized"`; `src/index.jsx` and Settings both apply the matching class to `<html>`.
4. Keep the default scheme as the original `dark` palette (the `auto` option still follows the OS preference).
5. Add `--color-button-font` and `--color-button-font-hover` tokens so primary buttons keep the original look in Light/Dark and the Solarized contrast in the Solarized scheme.
6. Restore the original HTML/manifest theme-color metadata (`#ffffff` / `#303d4d`).

## Consequences

- Existing users on the `dark` setting get the original dark style back; the `light` setting gets the original parchment look.
- Solarized Dark remains available in Settings and matches the PexegoUva News Digest.
- New themes must update all three palette blocks and the matching `.dark`/`.solarized` component selectors.
