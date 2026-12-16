---
type: "Reference"
title: "TypeScript and JSX"
description: "How custom tags and attributes type-check in TSX files rendered with react-render-static."
---

# TypeScript and JSX

The library has no types for tags. TSX files are checked against `JSX.IntrinsicElements` from `@types/react`, which lists HTML and SVG elements only.

## Unknown tags

A lowercase tag that is not in `JSX.IntrinsicElements`, such as `<dashboard>`, is a compile error (`Property 'dashboard' does not exist on type 'JSX.IntrinsicElements'`) until the interface is augmented. This declaration accepts every tag with any props:

```ts
import 'react';

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            [tagName: string]: any;
        }
    }
}
```

Individual tags can be declared instead of the index signature to get checked props:

```ts
declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            dashboard: { version?: string; theme?: 'light' | 'dark'; children?: React.ReactNode };
        }
    }
}
```

The repository's own tests use the index signature form in `src/testing/jsx.d.ts`.

## Tags that share a name with HTML elements

A tag that exists in HTML keeps its HTML prop types, even with the index signature above. `<option name="x">`, `<link target="_blank">` and `<fieldset submitButton={false}>` are compile errors because those props are not HTML attributes of those elements.

`createElement` is not checked against `JSX.IntrinsicElements` props in the same way and accepts any props for a string type:

```ts
createElement('option', { name: 'charting.chart' }, 'line');
```

## JavaScript files

JSX in `.js` and `.jsx` files is not type-checked, so none of the above applies to them.

## At runtime

Types have no effect on rendering. Every tag and attribute renders according to the [Rendering rules](/rendering-rules.md) regardless of how it is typed.
