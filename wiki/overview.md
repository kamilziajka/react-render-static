---
type: "Overview"
title: "Overview"
description: "What react-render-static is, what the package contains and what it requires."
---

# Overview

`react-render-static` renders a React tree to a string of static markup. It does not apply any HTML semantics: every tag name and attribute name is written as given, any element can have children and no element is moved, renamed or dropped. The output is well-formed XML, which makes the renderer usable for XML dialects such as Splunk Simple XML as well as for HTML.

## Package

The repository holds one npm package, `react-render-static`. It has two parts.

| Part | Entry point | Purpose |
|---|---|---|
| Library | `react-render-static` | Exports `render(node, options)`. |
| CLI | the `react-render-static` command and `react-render-static/cli` | The command loads a file and renders the component or element it exports. The `./cli` entry point exports `renderFile` and `run`. |

The CLI code imports the library code. The library entry point does not import the CLI code, so importing `react-render-static` does not load esbuild or commander.

## Requirements

| Requirement | Value |
|---|---|
| Node.js | `>=22.12.0` |
| React | `^19.3.0`, declared as a peer dependency |
| Module format | ES modules only (`"type": "module"`, no CommonJS build) |

## Runtime dependencies

| Dependency | Used by |
|---|---|
| `react-reconciler` | Library |
| `esbuild` | CLI |
| `commander` | CLI |

## Related docs

- [Library API](/library-api.md)
- [Rendering rules](/rendering-rules.md)
- [React support](/react-support.md)
- [CLI](/cli.md)
