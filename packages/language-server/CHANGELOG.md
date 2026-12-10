# Changelog

All notable changes to `beast-language-server` are recorded here. See the
repository's [changelog policy](../../docs/changelogs.md).

## [Unreleased]

## [0.2.9] - 2026-12-11

### Changed

- Use Octane `0.33.0` virtual code and Beast `^0.33.0`.

## [0.2.8] - 2026-12-04

### Changed

- Use Octane `0.29.0` virtual code and Beast `^0.29.0`.

## [0.2.7] - 2026-11-25

### Changed

- Use Octane `0.25.0` virtual code and Beast `^0.25.0`.
- Apply the project's JSX import source to Beast virtual code and recheck
  open Beast files when that setting changes.

## [0.2.6] - 2026-11-24

### Changed

- Use Octane `0.23.2` virtual code, Beast `^0.23.2`, and `@tsrx/oxc@0.24.0`.

## [0.2.5] - 2026-11-17

### Changed

- Use Octane `0.19.3` virtual code, Beast `^0.19.3`, and `@tsrx/oxc@0.23.0`.

## [0.2.4] - 2026-10-27

### Changed

- Use Octane `0.16.0` virtual code and Beast `^0.16.0`.

## [0.2.3] - 2026-10-17

### Changed

- Use Octane `0.13.8` virtual code and Beast `^0.13.8`, including the updated
  Strong diagnostics and inline-template expression parsing.

## [0.2.2] - 2026-10-10

### Changed

- Use Octane `0.12.1` virtual code, depend on `beast-tsrx@^0.12.1`, and include
  the explicit `@tsrx/oxc@0.20.0` compiler peer. Compiler diagnostics include
  source-located `scope` exits, `textarea` children, and Strong-mode errors.

### Fixed

- Hide generated helper names in auto-import completions as well as local
  completions after Octane added internal exports.

## [0.2.1] - 2026-09-14

### Fixed

- `fragment` elements no longer report "Property 'fragment' does not exist on
  type 'JSX.IntrinsicElements'". Other unknown lowercase elements are still reported.

## [0.2.0] - 2026-09-14

### Added

- Added `scope` to Beast keyword completions for Octane child scopes.
- Added TypeScript checking for `.btsx` files: components are lowered through
  Octane's TSX virtual code, so reference and type errors report at their Beast
  location, including props passed to imported `.btsx` components.
- Added TypeScript completions in embedded expressions, with auto-imports from
  workspace `.ts` modules, plus TypeScript hover and go-to-definition.

### Changed

- Depends on `octane@0.2.8` for TSX virtual code and `beast-tsrx@0.2.60`.

### Fixed

- TypeScript diagnostics no longer analyze raw TSRX, which TypeScript cannot
  parse, and no longer hide the resulting syntax errors.

## Before this changelog

Releases through `beast-language-server@0.1.0` predate this changelog.
