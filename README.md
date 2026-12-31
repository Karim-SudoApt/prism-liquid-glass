# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on project for Discord Android, initially targeting Discord Stable 359.24.

## Project status

**0.1.1 — verified foundation, not a finished redesign.**

- The theme uses Unbound's documented `bundle.json` structure: a base palette, semantic color roles, and raw system colors.
- The theme manifest points to its hosted bundle so it can be installed from a manifest URL.
- The plugin has a safe startup diagnostic and an Unbound self-test.
- GitHub Actions builds the plugin bundle; the workflow artifact is intended for on-device installation/testing.

The current theme is a translucent *color treatment*. It does **not** create true background blur, refraction, or iOS-style glass by itself. Unbound themes only recolor Discord's named colors; actual behavior and component changes require a plugin.

## Design direction

- Deep OLED-friendly navy/black foundations.
- Cool blue-violet highlights.
- Layered translucent surface tints and fine borders.
- High-contrast text and restrained specular accents.
- Rounded, floating surfaces where Discord's component structure permits.

## Compatibility

- Unbound SDK: `@unbound-app/api` 3.12.x
- Initial target: Discord Android Stable 359.24
- Android loader support and native capabilities must be verified on the target device.

## Android-only development workflow

The repository is maintained through GitHub. GitHub Actions performs the repeatable build, so a desktop development environment is not required for the user's install/test loop.

The Unbound desktop debugger workflow is not part of this project's required Android workflow. Device-side inspection is still needed before enabling Discord component patches.

## Build

The plugin lives in `plugins/prism-glass`; the theme lives in `themes/prism-glass`.

```sh
cd plugins/prism-glass
bun install
bun run build
```

## Safety policy

Prism does not patch guessed Discord exports. Each visual patch must be based on verified module/component information from the exact target Discord build, and must have a clean unpatch path.

## Documentation

- [Unbound developer overview](https://unbound.rip/docs/developer/overview)
- [Plugin lifecycle](https://unbound.rip/docs/developer/getting-started/lifecycle)
- [Finding Discord modules](https://unbound.rip/docs/developer/plugins/metro)
- [React component patching](https://unbound.rip/docs/developer/plugins/react-patching)
- [Theme format](https://unbound.rip/docs/developer/themes/types)
