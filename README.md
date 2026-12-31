# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on for Discord Android, targeting Discord Stable 359.24.

## Status

**0.6.0 — first composer glass styling pass; device verification required.**

The plugin patches the verified `FloatingChatInputContainer` render tree and finds the nearest multi-control `View` surrounding Discord's `ChatInputNativeComponent`. It adds a restrained translucent surface, a fine upper edge highlight, rounded corners and elevation while preserving the existing child controls and styles.

The diagnostic marker has been removed. The plugin settings panel remains available with copyable diagnostics, including whether the glass shell was matched.

## Current visual implementation

- Translucent midnight surface with a cool, pale edge highlight.
- Rounded composer shell with restrained elevation and shadow.
- Existing attachment, expression, input and send controls are preserved.
- No unsupported claim of live backdrop blur: this pass uses native React Native surface styling only.
- The target is guarded; if Discord changes its component tree, Prism logs that it could not safely match the shell rather than styling an arbitrary ancestor.

## Engineering notes

- Discord Android is React Native, not a DOM/CSS application.
- The patch modifies the smallest verified multi-control container around the native input.
- Themes change semantic color tokens but do not restructure Discord's native component tree.
- True backdrop blur requires a verified native rendering path and is not included in this first pass.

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
- [Theme colors](https://unbound.rip/docs/developer/themes/types)
- [Android loader](https://unbound.rip/docs/developer/loader/android)
- [Official Unbound repository](https://github.com/marioparaschiv/unbound)
