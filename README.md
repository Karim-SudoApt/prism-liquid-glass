# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on for Discord Android, initially targeting Discord Stable 359.24.

## Status

**0.3.0 — second visual pass; device verification pending.**

- Theme: a more translucent midnight palette with cool blue-violet accents, lighter floating surfaces, and softer card, input, and popout backgrounds.
- Plugin: styles Discord's `FloatingChatInputContainer` with a lighter glass-tinted surface, a brighter upper edge, a softer lower edge, rounded clipping, and deeper elevation.
- Safety: the plugin resolves its target by source path. If the component is absent, it leaves Discord untouched and reports the missing target. Disabling the plugin removes its patches.
- Build: GitHub Actions uses the Unbound workspace CLI and publishes the built output for direct installation.

This is still an incremental visual pass, not the completed iOS 26 Liquid Glass redesign. The current plugin styling provides translucency and edge/elevation cues, **not true live backdrop blur or refraction**. Those effects need a verified native blur component or supported Android rendering API, and must be validated against the exact Discord/Unbound build before being added. Floating navigation, broader panel restyling, and animated transitions are not implemented yet.

## Design direction

- OLED-friendly midnight foundations.
- Cool blue-violet highlights with restrained white edge lighting.
- Layered translucent surfaces rather than opaque blue panels.
- Soft elevation and rounded geometry.
- Readable text and conservative contrast.

## Compatibility target

- Discord Android Stable 359.24
- Unbound SDK `@unbound-app/api` 3.12.x
- Android loader support is early; actual behavior must be checked on-device.

## Android-only workflow

The source is maintained in GitHub and built by GitHub Actions. No desktop development environment is required for the user's install/test loop. The official Unbound debugger bridge is desktop-oriented, so component patches are added conservatively and validated through the device.

## Build

From the workspace root:

```sh
bun install
bunx @unbound-app/cli build plugins/prism-glass
```

## Safety

Prism uses source-path lookups rather than volatile Metro module numbers. Each patch checks its target and has an unpatch path. No broad global component replacement is enabled.

## Documentation

- [Unbound plugin anatomy](https://unbound.rip/docs/developer/getting-started/plugin-anatomy)
- [Finding Discord modules](https://unbound.rip/docs/developer/plugins/metro)
- [React component patching](https://unbound.rip/docs/developer/plugins/react-patching)
- [Theme colors](https://unbound.rip/docs/developer/themes/types)
- [Android loader](https://unbound.rip/docs/developer/loader/android)
