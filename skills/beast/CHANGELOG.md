# Changelog

All notable changes to the Beast Codex skill are recorded here. See the
repository's [changelog policy](../../docs/changelogs.md).

## [Unreleased]

## [0.33.0] - 2026-12-11

### Changed

- Update both skills for Beast and Octane `0.33.0` and document the
  compatible compiler, bundler, UI, router, and language-server versions.

## [0.29.0] - 2026-12-04

### Changed

- Update both skills for Beast and Octane `0.29.0`, matching companion
  packages, and independent hydration guidance.

## [0.25.0] - 2026-11-25

### Changed

- Update both skills for Beast and Octane `0.25.0`, matching companion
  packages, and the new data client and JSX import source options.

## [0.23.2] - 2026-11-24

### Changed

- Target Beast and Octane `0.23.2` in both skills. Update parser, bundler, UI,
  router, and language-server guidance and add the 0.23 migration reference.

## [0.19.3] - 2026-11-17

### Changed

- Target Beast/Octane `0.19.3` in both bundled skills, update companion and
  router versions and the `@tsrx/oxc@0.23.0` parser peer, and document the
  language server `0.2.5` dependency update.
- Add the 0.19 migration reference for lone arm expressions, stable error codes,
  new Strong diagnostics, `useInitialValue`, and the stripped Strong directive.
- Update the coverage ledger with 0.19 regressions.

## [0.16.0] - 2026-10-27

### Changed

- Target Beast/Octane `0.16.0` in both bundled skills, update companion and
  router versions, and document the language server `0.2.4` dependency update.
- Add the 0.16 migration reference for hydration protocol 3, server error
  fallbacks, commit-phase writes, parallel transitions, and Trusted Types.
- Update the coverage ledger with 0.16 regressions.

## [0.13.8] - 2026-10-17

### Changed

- Target Beast/Octane `0.13.8` in both bundled skills, update companion and
  router versions, and document the language server `0.2.3` dependency update.
- Add the 0.13 migration reference for Strong templates/diagnostics, compiled
  boundaries, Provider cleanup, query snapshots, typed Vite output, profiling
  schema 2, and the compatible optional Devtools `0.1.23` add-on.
- Update the coverage ledger with compiled boundary and 0.13 regressions.

## [0.12.1] - 2026-10-10

### Added

- Ship the Beast and React-to-Beast skills together in a versioned
  `beast-skills` GitHub release archive after all repository checks pass.

### Changed

- Document the creator’s optional development tools, Beast UI and icon initialization,
  keyboard prompts, and automation/deferred-setup flags.

- Update the README for the Beast/Octane `0.12.1` toolchain, explicit parser
  installation, companion packages, scaffold options, migration behavior, and
  current TypeScript language-server features.

- Target Beast/Octane `0.12.1`, update both tracked skills and router peers,
  and add the Octane 0.12 migration reference for parser installation, literal
  text, new hooks, Strong effects/refs, signal holes, hydration, and scheduling.

- Target Beast/Octane `0.8.0`, document Strong-mode state/effect and DOM
  diagnostics, and add the Octane 0.8 migration guide. Update router reference
  versions to bindings whose peers accept Octane `^0.8.0`.

- Align the skill target with Beast/Octane `0.7.1`, add the Octane 0.7 migration reference, and list the new `scope`-exit, `textarea`, and `"use strong"` placement errors in the syntax cheatsheet.

- Align the skill target with Beast/Octane `0.6.0` and add the Octane 0.6 migration reference, including the intervening 0.5 changes.

- Align the skill version with the Beast/Octane `0.4.3` release and add the
  Octane 0.4 migration guide for companion package peers, TypeScript in
  `module` blocks, new `Hydrate` diagnostics, and `domBindingFixedProps`.

- Align the skill version with the Beast/Octane `0.3.2` release and add the
  migration guide for contexts, signals, textarea restoration, and native
  attribute contracts.

- Updated the coverage ledger and compatibility guidance for `octane@0.2.13`
  and the `0.1.50` Rspack/Rsbuild plugins.
- Replaced `nativeReads` build-tool guidance with Octane's automatic signal
  detection, and noted that `textTypes` covers native `.tsrx` only.
- Expanded Strong-mode coverage notes for ambient, module-state, ref, and state
  getter render diagnostics.

## [0.3.0] - 2026-08-29

### Added

- Added authoring guidance for setup-bearing and code-only `scope` children.
- Added build-tool guidance for Octane's experimental `nativeReads` option.

### Changed

- Updated the coverage ledger and compatibility guidance for `octane@0.1.49`
  and the `0.1.44` Rspack/Rsbuild plugins.
- Expanded Strong-mode coverage notes to include nondeterministic render
  diagnostics.

## Before this changelog

Releases through Beast skill `0.2.0` predate this changelog.
