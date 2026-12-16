---
type: "Architecture"
title: "Architecture"
description: "The modules of the library and the CLI and how data flows through them."
---

# Architecture

## Library: `src`

| Module | Responsibility |
|---|---|
| `index.ts` | Main entry point of the package. Public exports: `render` and `RenderOptions`. |
| `render.ts` | Creates a container node and a React root, renders synchronously, serializes, unmounts the root. Collects uncaught errors and rethrows the first one. |
| `reconciler.ts` | The `react-reconciler` instance and its host configuration. Works in mutation mode. Host instances are the node objects from `nodes.ts`. |
| `nodes.ts` | The in-memory tree: `ContainerNode`, `ElementNode` and `TextNode`, plus append, insert and remove operations. |
| `serialize.ts` | Turns the tree into a string in compact or prettified form and turns props into attributes. |
| `escape.ts` | `escapeText` and `escapeAttribute`. |
| `names.ts` | Validation of tag names and attribute names. |

### Flow of one `render` call

1. `render.ts` creates an empty `ContainerNode` and a concurrent root for it with `reconciler.createContainer`.
2. `updateContainerSync` followed by `flushSyncWork` renders and commits the tree synchronously. While committing, the host configuration builds `ElementNode` and `TextNode` objects under the container. Element nodes hold a reference to the element's props.
3. If the uncaught error callback of the root collected an error, it is thrown.
4. `serialize` walks the container's children. Nodes marked `hidden` by React, which are the content of a suspended `Suspense` boundary or of a hidden `Activity`, are skipped. Name validation, value validation and escaping happen here.
5. In a `finally` block the root is updated to `null` and flushed, which unmounts the tree and runs cleanups.

### Host configuration

- `supportsMutation` is `true`. Persistence and hydration are off.
- `shouldSetTextContent` returns `false` for every element, so every string child becomes a `TextNode`.
- There is one shared host context object and no per-element context, so no parent/child validation takes place.
- `commitUpdate` replaces the props reference of an `ElementNode`. `commitTextUpdate` replaces the text of a `TextNode`.
- `hideInstance`, `hideTextInstance` and their counterparts set the `hidden` flag.
- Callbacks for caught and recoverable errors are no-ops.

## CLI: `src/cli`

| Module | Responsibility |
|---|---|
| `bin.ts` | Entry point of the command. Calls `run` with `process.argv.slice(2)` and sets `process.exitCode`. |
| `run.ts` | Defines the command with commander, parses arguments, calls `renderFile` and writes the result or the error. Takes `stdout`, `stderr` and `cwd` as parameters. |
| `render-file.ts` | Resolves the path, loads the module, picks the export, creates the element and calls `render` from `../render.js`. |
| `load-module.ts` | Bundles the file with esbuild and evaluates the bundle with `vm.compileFunction` and a `require` function bound to the file's location. Reports whether the file's `react` differs from the CLI's. |
| `index.ts` | The `react-render-static/cli` entry point. Public exports: `renderFile`, `RenderFileError`, `run` and their option types. |

### Flow of one command invocation

1. `bin.ts` passes the arguments to `run`.
2. `run.ts` parses them. Usage errors are written by commander and end with exit code `1`.
3. `render-file.ts` checks that the file exists and calls `loadModule`.
4. `load-module.ts` runs an esbuild build with `bundle: true`, `write: false`, `format: 'cjs'`, `platform: 'node'`, `packages: 'external'`, `jsx: 'automatic'` and the `jsx` loader for `.js` files. The output text is compiled into a function with the parameters `require`, `module`, `exports`, `__filename` and `__dirname` and called.
5. `render-file.ts` reads the requested export from `module.exports`, wraps a component in `createElement` or uses an element as is and calls `render`.
6. `run.ts` writes the markup and a line break to standard output or to the `--output` file.
