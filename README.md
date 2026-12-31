# Prism — Liquid Glass for Discord

Prism is an experimental Unbound add-on for Discord Android, initially targeting Discord Stable 359.24.

## Status

**0.5.0 — composer tree diagnostic; device verification required.**

This build replaces the earlier root-style test with the documented Unbound pattern used by its own Character Counter plugin: preserve the rendered component and append a React Native child. It adds a small temporary `PRISM 0.5` marker to the composer and logs a bounded component-tree snapshot on its first render.

The diagnostic separates:
1. Whether Discord's composer module can be found.
2. Whether the React patch registers.
3. Whether Discord renders the target.
4. What component types and props exist in the returned tree.
5. Whether an appended React Native child is visible on the device.

The marker is diagnostic only and will be removed before the visual redesign.

## Engineering findings

- Discord Android is a React Native application, not a DOM/CSS application. Desktop CSS selectors are not the styling interface.
- Unbound's React patch API returns the rendered tree; patches should preserve existing children and modify the smallest verified subtree.
- The official Unbound Character Counter patches the same `FloatingChatInputContainer` module and appends a React child instead of assuming the root accepts a `style` prop.
- Unbound's official Chat Bubbles plugin demonstrates that Android-native views can be inspected and modified through the native bridge. Its blur implementation captures and downsamples the chat background, blurs the bitmap with Android RenderScript, and paints it through a shader. This is a specific native implementation, not a universal backdrop-blur API.
- Themes override semantic Discord color tokens; they do not rearrange the component tree or create floating navigation and glass surfaces by themselves.

## Design direction

- OLED-friendly midnight foundations.
- Cool blue-violet highlights with restrained white edge lighting.
- Layered translucent surfaces rather than opaque blue panels.
- Soft elevation and rounded geometry.
- Readable text and conservative contrast.
- Genuine backdrop blur only where a verified native rendering path supports it.

## Compatibility target

- Discord Android Stable 359.24
- Unbound SDK `@unbound-app/api` 3.12.x
- Android loader support is early; actual behavior must be checked on-device.

## Android-only user workflow

Source is maintained in GitHub and built by GitHub Actions. The user does not need a desktop development environment for installation and testing.

## Documentation

- [Unbound plugin anatomy](https://unbound.rip/docs/developer/getting-started/plugin-anatomy)
- [Finding Discord modules](https://unbound.rip/docs/developer/plugins/metro)
- [React component patching](https://unbound.rip/docs/developer/plugins/react-patching)
- [Patching functions](https://unbound.rip/docs/developer/plugins/patching)
- [Theme colors](https://unbound.rip/docs/developer/themes/types)
- [Android loader](https://unbound.rip/docs/developer/loader/android)
- [Official Unbound repository](https://github.com/marioparaschiv/unbound)
