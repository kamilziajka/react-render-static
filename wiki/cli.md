---
type: "Reference"
title: "CLI"
description: "The react-render-static command: options, file loading, React resolution, exit codes and the programmatic API."
---

# CLI

The package `react-render-static` installs one command, `react-render-static`.

```sh
react-render-static [options] <file>
```

It loads `<file>`, takes one of its exports, renders it with the library and writes the markup followed by a line break.

## Options

| Option | Default | Effect |
|---|---|---|
| `-p, --prettify` | off | Prettified output. |
| `-i, --indent <spaces>` | `2` | Number of spaces per indentation level when prettifying. A non-negative integer. |
| `-d, --xml-declaration` | off | Prepends `<?xml version="1.0" encoding="UTF-8"?>`. |
| `-e, --export <name>` | `default` | Name of the export to render. |
| `--props <json>` | `{}` | JSON object passed to the component as props. |
| `-o, --output <file>` | none | Writes the markup to this file instead of standard output. The directory must exist. |
| `-V, --version` | | Prints the version of the package. |
| `-h, --help` | | Prints usage. |

`<file>` and `--output` are resolved against the current working directory.

## What can be exported

| Export value | Rendered as |
|---|---|
| A function or class component | `createElement(Component, props)` |
| A `memo`, `forwardRef` or `lazy` component | `createElement(Component, props)` |
| A React element | The element itself. `--props` is ignored. |
| Anything else | Error |

## File loading

The file is bundled in memory with esbuild and evaluated. Nothing is written to disk.

- Supported entry and import extensions are the ones esbuild handles by default, including `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs` and `.json`.
- JSX is accepted in `.js` files as well as in `.jsx` and `.tsx` files.
- JSX uses the automatic runtime, so a file does not need to import `React`.
- Relative imports are bundled with the file. Imports of packages are left as `require` calls and resolved from the directory of the file.
- The bundle is CommonJS targeting Node.js 22. Top-level `await` in the file is not supported.
- No Babel configuration and no TypeScript type checking are involved. A `tsconfig.json` next to the file is read by esbuild for its compiler options, and the automatic JSX runtime setting of the CLI overrides the `jsx` setting.
- The file is loaded again on every invocation. There is no cache.

## React resolution

Components and the renderer must use the same copy of `react` for hooks and context to work.

| Situation | Behaviour |
|---|---|
| `react` resolves from the file's directory to the copy the CLI uses | Renders normally. This is the case when `react-render-static` and `react` are installed in the same project. |
| `react` does not resolve from the file's directory | `react` and `react/*` imports of the file fall back to the copy the CLI uses. Renders normally. |
| `react` resolves from the file's directory to a different copy | A warning is written to standard error and rendering is attempted. Components that use hooks or context fail. |

## Output and exit codes

| Outcome | Standard output | Standard error | Exit code |
|---|---|---|---|
| Rendered, no `--output` | markup and a line break | empty | `0` |
| Rendered with `--output` | empty | empty | `0` |
| `--help`, `--version` | the text | empty | `0` |
| Missing file argument, unknown option, invalid option value | empty | usage error | `1` |
| File not found, export not found, export not renderable | empty | `Error occurred while trying to render <file>.` and the message | `1` |
| Component throws, syntax error, unresolved import, output not writable | empty | `Error occurred while trying to render <file>.` and the stack trace | `1` |

## Programmatic API

```ts
import { renderFile, run, RenderFileError } from 'react-render-static/cli';
```

| Export | Signature | Description |
|---|---|---|
| `renderFile` | `(filePath: string, options?: RenderFileOptions) => Promise<string>` | Loads and renders a file. `RenderFileOptions` is `RenderOptions` plus `exportName`, `props`, `cwd` and `onWarning`. |
| `run` | `(args: string[], io?: Partial<RunIo>) => Promise<number>` | Runs the command with the given arguments, without the leading `node` and script entries, and resolves with the exit code. `RunIo` has `stdout`, `stderr` and `cwd`. |
| `RenderFileError` | class extending `Error` | Thrown by `renderFile` for a missing file, a missing export and an export that is not renderable. |
