# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on project for Discord Android, targeting Discord Stable 359.24.

## Current status

**Foundation milestone (0.1.0):**
- Adds a Midnight-based translucent colour theme.
- Establishes an Unbound plugin scaffold and automated build.
- Keeps the visual theme separate from runtime component patches.

This first milestone is a glass-inspired colour/surface treatment, **not yet full iOS-style blur or refraction**. Discord's React Native views need to be identified on the target build before safely patching the home, channel list, chat composer, and navigation. Those patches will be added incrementally and tested on-device.

## Design direction

- Deep OLED-friendly navy/black foundations.
- Cool blue-violet highlights.
- Layered translucent surface tints and fine borders.
- High-contrast text and restrained specular accents.
- Rounded, floating surfaces where Discord's component structure permits.

## Compatibility

- Unbound add-on API: 3.x
- Target Discord: Android Stable 359.24 (initial target)
- Android loader support is evolving; test on a duplicate/test setup when possible.

## Build

The plugin lives in `plugins/prism-glass`. The theme lives in `themes/prism-glass`.

```sh
cd plugins/prism-glass
bun install
bun run build
```

See [Unbound developer docs](https://unbound.rip/docs/developer/overview).
