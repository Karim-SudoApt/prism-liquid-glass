# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on for Discord Android, targeting Discord Stable 359.24.

## Status

**0.6.1 — dark composer surface refinement; device verification required.**

This revision fixes the inset/double-composer appearance reported in 0.6.0. The patch no longer adds a second highlight child, margins, or padding to Discord's existing composer row. It preserves the original React child tree and merges only visual surface styles into the matched existing View.

## Current visual implementation

- Near-black charcoal surface, designed for dark Discord themes.
- Rounded edge and restrained border/shadow.
- No extra margins or padding, so Discord's original controls retain their layout.
- Existing attachment, expression, input and send controls are preserved.
- No unsupported claim of live backdrop blur: this pass uses native React Native surface styling only.

## Compatibility target

- Discord Android Stable 359.24
- Unbound SDK `@unbound-app/api` 3.12.x

## Android-only workflow

Source is maintained in GitHub and built by GitHub Actions. No desktop development environment is required for installation or testing.

## Documentation

- [Unbound plugin anatomy](https://unbound.rip/docs/developer/getting-started/plugin-anatomy)
- [Finding Discord modules](https://unbound.rip/docs/developer/plugins/metro)
- [React component patching](https://unbound.rip/docs/developer/plugins/react-patching)
- [Patching functions](https://unbound.rip/docs/developer/plugins/patching)
- [Android loader](https://unbound.rip/docs/developer/loader/android)
- [Official Unbound repository](https://github.com/marioparaschiv/unbound)
