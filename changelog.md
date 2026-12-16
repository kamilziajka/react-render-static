# Changelog

## 2.0.0

### Breaking changes

- Node.js `>=22.12.0` is required.
- React `^19.3.0` is required and is a peer dependency instead of a dependency.
- The package is an ES module only.
- Text and attribute values are escaped (`&`, `<`, `>` and in attributes also `"`, tab and line breaks).
- Props with the value `undefined` or `null` are omitted instead of rendering `"undefined"` and `"null"`.
- Props with an object, array, function or symbol value throw a `TypeError` instead of rendering `[object Object]` or the function source.
- Tag names and attribute names that are not valid XML names throw a `TypeError`.
- `Config` is renamed to `RenderOptions` and `prettify` is optional.
- Prettified output is produced by the renderer itself. `xml-formatter` is no longer used and layout can differ from 1.x for mixed content.
- The CLI no longer uses Babel or the project's Babel configuration. Files are compiled with esbuild.

### Added

- Rendering goes through `react-reconciler`, so hooks, context, `memo`, `forwardRef`, error boundaries, `Suspense` fallbacks and `Activity` work.
- Class components render through their `render` method.
- `render` options `indentation`, `xmlDeclaration` and `identifierPrefix`.
- CLI: TypeScript and TSX input, JSX without importing React, `--indent`, `--xml-declaration`, `--export`, `--props` and `--output`.
- CLI: programmatic API `renderFile` and `run` from `react-render-static/cli`.

## 1.1.0

- Support for React Fragments.

## 1.0.1 and 1.0.0

- Initial releases of the library with a bundled command line tool.
