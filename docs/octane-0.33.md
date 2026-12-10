# Upgrade Beast to Octane 0.33.0

Upgrade Beast and Octane together, then rebuild client and server output from
the same dependency set. Use UI and router bindings that accept Octane
`^0.33.0`.

| Package | Version |
| --- | --- |
| `beast-tsrx`, `create-beast`, `octane` | `0.33.0` |
| `beast-language-server` | `0.2.9` |
| `@tsrx/oxc` | `0.24.0` |
| `@tsrx/typescript-plugin` | `0.7.28` |
| `@octanejs/rspack-plugin` / `@octanejs/rsbuild-plugin` | `0.5.0` / `0.3.1` |
| `@octanejs/base-ui` / `@octanejs/radix` / `@octanejs/shadcn` | `0.2.3` / `0.1.87` / `0.0.77` |
| `@octanejs/remix-router` / `@octanejs/tanstack-router` | `0.1.82` / `0.3.19` |

## Workers, routes, and Strong mode

- Put a `module worker` block in a native `.tsrx` module. In a BTSX component
  import its functions with a query such as `import { label } from
  "./Jobs.tsrx?octane-worker"`. The complete Vite and Rspack adapters build
  `/_octane/worker.js` when the client uses a worker. [Octane 0.33 release notes]
- Octane 0.32 added `routes: true` for generating the `octane/router` route
  tree in Vite and Rspack. Use a native TSRX route file to compose BTSX
  components. Pathless layouts now omit their underscore-prefixed segment
  from the URL. [Octane changelog]
- In Strong BTSX, derive each row's DOM ID from its key or call `useId()`
  inside the row. Move state that changes after render into a state hook,
  ref, or signal, and keep `derived$` computations free of writes.
  [Octane 0.33 release notes]
- Octane 0.31 added `useTrackedLayoutSnapshot` to measure after commits when
  inputs change. Octane 0.30 introduced cooperative time-slicing for
  transitions and `useDeferredValue`. [Octane changelog]

## Optional scaffold add-ons

The published Devtools and Page Builder packages currently target older
Beast and Octane versions. For an aligned starter, leave those options
unselected until compatible add-on releases are available.
[Devtools on npm] · [Page Builder on npm]

[Octane 0.33 release notes]: https://github.com/octanejs/octane/releases/tag/octane%400.33.0
[Octane changelog]: https://github.com/octanejs/octane/blob/octane%400.33.0/packages/octane/CHANGELOG.md
[Devtools on npm]: https://www.npmjs.com/package/@beastjs/devtools
[Page Builder on npm]: https://www.npmjs.com/package/@beastjs/page-builder
