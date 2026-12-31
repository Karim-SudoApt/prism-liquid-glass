# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on for Discord Android, initially targeting Discord Stable 359.24.

## Status

**0.4.0 — diagnostic build; device verification required.**

This release temporarily replaces the previous subtle composer styling with an unmistakable magenta test surface. It is intentionally not the final design.

The diagnostic distinguishes four separate states:

1. The Discord source-path lookup is available.
2. The React patch registers.
3. Discord actually renders the target component.
4. The returned React element accepts the injected style.

The plugin's self-test reports success only after the target has rendered. A registered patch by itself is not counted as success. The plugin also removes only its own patch when stopped.

## Why this build exists

The 0.3.0 screenshot feedback indicated no meaningful visible change. Rather than layering more styling onto an unverified target, 0.4.0 tests the component lookup and render path with a highly visible temporary surface. The result will tell us whether to keep this target, patch a child surface, or locate a different Discord component.

## Design direction

- OLED-friendly midnight foundations.
- Cool blue-violet highlights with restrained white edge lighting.
- Layered translucent surfaces rather than opaque blue panels.
- Soft elevation and rounded geometry.
- Readable text and conservative contrast.
- Genuine backdrop blur only where a verified native blur/rendering path supports it.

## Compatibility target

- Discord Android Stable 359.24
- Unbound SDK `@unbound-app/api` 3.12.x
- Android loader support is early; actual behavior must be checked on-device.

## Android-only workflow

The source is maintained in GitHub and built by GitHub Actions. No desktop development environment is required for the user's install/test loop.

## Build

From the workspace root:

```sh
bun install
bunx @unbound-app/cli build plugins/prism-glass
```

## Safety

The diagnostic uses a source-path lookup rather than a volatile Metro module number. It changes only the targeted component's returned root style and removes only its own patch when disabled. It does not replace Discord screens or alter messages.

## Documentation

- [Unbound plugin anatomy](https://unbound.rip/docs/developer/getting-started/plugin-anatomy)
- [Finding Discord modules](https://unbound.rip/docs/developer/plugins/metro)
- [React component patching](https://unbound.rip/docs/developer/plugins/react-patching)
- [Theme colors](https://unbound.rip/docs/developer/themes/types)
- [Android loader](https://unbound.rip/docs/developer/loader/android)
