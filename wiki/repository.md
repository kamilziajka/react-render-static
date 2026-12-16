---
type: "Reference"
title: "Repository"
description: "Layout of the react-render-static repository, its tooling, scripts, tests, conventions, CI and how the package is published."
---

# Repository

## Layout

The repository is a single npm package. There are no workspaces.

```
package.json                     the published package
tsconfig.json                    compiler options, used for type checking
tsconfig.build.json              build configuration, excludes tests and src/testing
vitest.config.ts                 test configuration
src/                             library sources and tests
src/cli/                         CLI sources and tests
src/testing/setup.ts             test setup shared by all test files
src/testing/jsx.d.ts             JSX typings used by the tests only
fixtures/                        component files rendered by the CLI tests
wiki/                            this knowledge base
changelog.md                     release notes
CLAUDE.md                        instructions for coding agents
.github/workflows/ci.yml         CI
.github/workflows/release.yml    publishes to npm on a version tag
```

Build output goes to `dist/` and is not committed. `src/cli` compiles to `dist/cli`.

## Tooling

| Purpose | Tool |
|---|---|
| Package manager | npm |
| Language | TypeScript, strict, `module` and `moduleResolution` set to `NodeNext` |
| Build | `tsc` only. There is no bundler and no Babel. |
| Tests | Vitest in the `node` environment |
| Coverage | `@vitest/coverage-v8` |

There is no linter and no formatter configured.

## Scripts

| Command | What it does |
|---|---|
| `npm run build` | Removes `dist/`, compiles `src` with `tsc -p tsconfig.build.json` and makes `dist/cli/bin.js` executable. |
| `npm run typecheck` | Type-checks sources and tests without emitting. |
| `npm test` | Builds, then runs all tests once. |
| `npm run test:watch` | Runs Vitest in watch mode without building first. |
| `npm run test:coverage` | Builds, then runs all tests with a coverage report. |
| `npm run check` | Type-checks, then builds and tests. CI runs this. |

`src/cli/bin.test.ts` spawns `dist/cli/bin.js`, so it needs a build. All other tests import the sources directly.

## Tests

- Test files sit next to the sources as `*.test.ts` and `*.test.tsx` and are excluded from the build.
- `src/testing/setup.ts` spies on `console.error` and `console.warn` and fails any test during which either is called.
- Library tests are split by subject: `escape`, `names`, `nodes` and `serialize` are unit tests of single modules. `render-elements`, `render-components`, `render-hooks`, `render-errors`, `render-html-semantics`, `render-options` and `render-dashboard` go through the public `render` function.
- CLI tests in `src/cli`: `render-file.test.ts` covers loading and rendering fixture files, `run.test.ts` covers the command in-process and `bin.test.ts` runs the built binary as a child process.

## Code conventions

- Four spaces of indentation, single quotes, semicolons.
- No comments in code.
- Relative imports carry the `.js` extension, as `NodeNext` resolution requires.
- Type-only imports use `import type` or the inline `type` modifier (`verbatimModuleSyntax` is on).
- File names are lowercase with dashes, including `readme.md`, `license.md` and `changelog.md`.

## CI

`.github/workflows/ci.yml` runs on pushes to `master` and on pull requests. For each of Node.js 22, 24 and 26 it runs `npm ci` and `npm run check`.

`.github/workflows/release.yml` runs when a tag starting with `v` is pushed. On Node.js 24 it:

1. Fails if the tag is not `v` followed by the `version` in `package.json`.
2. Runs `npm ci`.
3. Runs `npm publish --access public`, which first runs `prepublishOnly` and with it `npm run check`.

The workflow has no npm token. It requests an OIDC token (`id-token: write`) and authenticates through npm trusted publishing, which requires this repository and the workflow file name `release.yml` to be registered as a trusted publisher in the settings of the package on npmjs.com.

## Publishing

- The package publishes its `dist/` directory plus `package.json`, `readme.md` and `license.md` (`"files": ["dist"]`).
- `package.json` declares two entry points, `.` (`dist/index.js`) and `./cli` (`dist/cli/index.js`), and the binary `react-render-static` (`dist/cli/bin.js`).
- The `prepublishOnly` script runs `npm run check`.
- A release is published by the release workflow when a tag `v<version>` is pushed, for example `v2.0.0` for version `2.0.0`.
- The steps of a release are: set `version` in `package.json` and `package-lock.json`, add the version to `changelog.md`, commit, tag the commit `v<version>` and push the commit and the tag.
