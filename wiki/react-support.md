---
type: "Reference"
title: "React support"
description: "Which React features react-render-static renders and how effects, Suspense, Activity and useId behave."
---

# React support

The library renders through `react-reconciler` with its own host configuration, so components run inside a real React root. The supported React range is `^19.3.0`.

## Components

| Feature | Behaviour |
|---|---|
| Function components | Rendered. Called once per `render` call outside `StrictMode`. |
| Class components and `PureComponent` | Rendered, including initial `state`, `getDerivedStateFromProps` and `contextType`. |
| `memo`, `forwardRef` | Rendered. |
| `ref` prop on a function component | Passed to the component as a prop. |
| Fragments, `StrictMode`, `Profiler` | Render their children. |
| Context | A context used as a provider, `Context.Provider`, `Context.Consumer`, `useContext` and `use(Context)` all work. A provided value does not leak into later `render` calls. |
| Error boundaries | Work. The output contains what the boundary renders after the error. |
| `Children` helpers, `cloneElement`, `isValidElement` | Work, they are plain React APIs. |
| Async function components | Not supported. React writes an error to `console.error` and the component suspends. |

## Hooks

All hooks can be called. A single `render` call produces the tree of the initial mount.

| Hook | Value during `render` |
|---|---|
| `useState`, `useReducer` | The initial state. An update made during rendering is applied before output. |
| `useMemo`, `useCallback`, `useRef` | As in any React root. |
| `useContext`, `use(Context)` | The nearest provided value or the default. |
| `use(promise)` | Suspends. See Suspense below. |
| `useId` | A unique id string. See Ids below. |
| `useSyncExternalStore` | The result of `getSnapshot`. `getServerSnapshot` is not called. |
| `useTransition` | `isPending` is `false`. |
| `useDeferredValue` | The value passed in. |
| `useOptimistic` | The value passed in. |
| `useActionState` | The initial state, `isPending` is `false`. |
| `useDebugValue`, `useImperativeHandle`, `useEffectEvent` | No effect on output. |

## Effects and lifecycle

| Callback | When it runs | Effect of a state update on the output |
|---|---|---|
| `useLayoutEffect`, `componentDidMount` | Before the output is produced | Applied. The output reflects the updated state. |
| `useEffect` | After the output is produced, before `render` returns | Not applied. |
| Effect cleanups, `componentWillUnmount` | Before `render` returns | None. |

For one component the order is: layout effect, effect, layout effect cleanup, effect cleanup. No work stays scheduled after `render` returns.

An error thrown in `componentDidMount` or a layout effect makes `render` throw.

## Suspense and Activity

`render` is synchronous and does not wait for anything.

- A `Suspense` boundary whose content suspends renders its `fallback`. The suspended content is not in the output. Other boundaries are not affected.
- A `lazy` component suspends on its first render, so its boundary renders the fallback.
- `<Activity mode="hidden">` renders nothing. `<Activity mode="visible">` renders its children.

## Ids

`useId` returns ids from a counter that React keeps per process, not per `render` call. Ids are unique across all `render` calls in one process, and the same tree rendered twice in one process gets different ids. The `identifierPrefix` option is inserted into every id, for example `_dash-r_0_` for the prefix `dash-`.

## Warnings

React development warnings, such as the missing `key` warning for arrays, are written to `console.error` as in any React root when `NODE_ENV` is not `production`. The renderer adds no warnings of its own and performs no DOM nesting validation.
