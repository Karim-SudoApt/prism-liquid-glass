# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on for Discord Android, initially targeting Discord Stable 359.24.

## Status

**0.2.2 — first visual plugin patch; device verification pending.**

- Theme: documented Unbound palette with cool blue-violet accents and translucent color roles.
- Plugin: first focused component patch targets Discord's `FloatingChatInputContainer` by source path and adds a restrained translucent surface, fine border and soft shadow.
- Safety: if the component target is absent, the plugin leaves Discord untouched and reports the missing target. Disabling the plugin removes its patches.
- Build: GitHub Actions uses the Unbound workspace CLI and publishes the built output for direct installation.

This is an early visual pass, not the completed iOS 26 Liquid Glass redesign. It does not yet add system-wide blur, refraction, floating navigation or animated transitions. Those require more verified Discord component targets and native capability checks on the exact Android build.

## Design direction

- OLED-friendly midnight foundations.
- Cool blue-violet highlights.
- Translucent surfaces with subtle edge lighting.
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
