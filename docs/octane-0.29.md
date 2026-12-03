# Upgrade Beast to Octane 0.29.0

Upgrade Beast and Octane together, then rebuild client and server output from
the same dependency set. Use UI and router bindings whose peers accept Octane
`^0.29.0`.

| Package | Version |
| --- | --- |
| `beast-tsrx`, `create-beast`, `octane` | `0.29.0` |
| `beast-language-server` | `0.2.8` |
| `@tsrx/oxc` | `0.24.0` |
| `@tsrx/typescript-plugin` | `0.7.22` |
| `@octanejs/rspack-plugin` / `@octanejs/rsbuild-plugin` | `0.3.4` / `0.2.12` |
| `@octanejs/base-ui` / `@octanejs/radix` | `0.1.83` / `0.1.83` |
| `@octanejs/shadcn` | `0.0.73` |
| `@octanejs/remix-router` / `@octanejs/tanstack-router` | `0.1.78` / `0.3.15` |

## Independent hydration

An independent `Hydrate` widget dispatches a bubbling `octane:hydrated` event
from its wrapper after its first commit and mount effects, before captured input
replays. Listen on the wrapper or an ancestor. Ordinary boundaries continue to
use `onHydrated`.

Beast's Vite, Rspack, and Rsbuild adapters carry independent widget metadata
from `.btsx` into Octane's client build manifest. In a custom SSR setup, pass
the matching client manifest's build ID and widget records to
`renderToString` through `independentHydration`, then initialize
`bootstrapIndependentHydration` from `octane/hydration` with the same build ID
and your module and stylesheet loaders. Rsbuild's Octane app integration
supplies this wiring for its generated server and client entries.

## Router, Strong mode, and universal rendering

- Octane 0.28 introduced `octane/router`, a data router with nested code
  routes, loaders, actions, and SSR support through `octane/router/server`.
  Octane 0.29 fixes blocked Back navigations to the initial browser entry and
  makes shallow navigations supersede pending loads.
- Strong mode now checks `.set()` on `$`-suffixed signals for invalid state
  writes during render, synchronous effect and ref setup, and updater functions.
  Development builds also diagnose base hooks that collide on a shared slot in
  an uncompiled custom-hook module. Use `.tsrx` or declare Octane in the owning
  package so its compiler can assign slots.
- Universal renderers can opt into signal bindings with `signal-bindings` and
  layout snapshots with `layout-snapshot`. The layout queue exports are
  available from `octane/universal` and `octane/universal/native`.

## Optional scaffold add-ons

Devtools `0.1.23` declares Beast and Octane peers at `^0.13.8`. Page Builder
`0.3.0` depends on Beast and Octane `0.13.8`. Both are opt-in.

See the [Octane 0.29 release notes] and [Octane changelog] for upstream changes.

[Octane 0.29 release notes]: https://github.com/octanejs/octane/releases/tag/octane%400.29.0
[Octane changelog]: https://github.com/octanejs/octane/blob/octane%400.29.0/packages/octane/CHANGELOG.md
