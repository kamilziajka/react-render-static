# react-render-static

One npm package, `react-render-static`, with two parts:

- `src/`: the library. Renders a React tree to markup through `react-reconciler` without HTML semantics. Entry point `react-render-static`.
- `src/cli/`: the `react-render-static` command. Loads a component file with esbuild and renders it with the library. Entry point `react-render-static/cli`.

Read `wiki/index.md` before working on behaviour you do not know yet. It is the documentation of this project.

## Commands

```sh
npm run check          # typecheck, build and test, same as CI
npm test               # build, then run all tests
npx vitest run <path>  # run one test file
npm run typecheck
npm run build
```

`src/cli/bin.test.ts` runs the built `dist/cli/bin.js`. Run `npm run build` before running it on its own.

## Code rules

- No comments in code. Explain reasoning in the reply or the pull request instead.
- Four spaces, single quotes, semicolons. Match the surrounding code.
- ES modules only. Relative imports end in `.js`.
- Tests sit next to the source as `*.test.ts` or `*.test.tsx`. Every behaviour change comes with a test.
- A test fails if `console.error` or `console.warn` is called, see `src/testing/setup.ts`. Fix the cause instead of silencing it.
- The renderer must not gain HTML-specific behaviour: no special tags, no special attributes and no nesting checks. `render-html-semantics.test.tsx` guards this.
- Keep runtime dependencies minimal. Library modules in `src/` must not import from `src/cli/`, esbuild or commander.

## Writing rules

- No em dashes or en dashes. Use a hyphen, a comma, a colon or a full stop.
- No Oxford comma.
- File names are lowercase with dashes: `readme.md`, `license.md`, `changelog.md`.

## Knowledge base rules

`wiki/` is an OKF knowledge base managed with Globu. Its full rules are in `wiki/index.md`.

- The wiki holds plain facts about the current state of the project: behaviour, API, layout and tooling.
- Never write decisions, rationale, alternatives, plans or history into the wiki.
- When a change alters behaviour, the API, the CLI, the layout or the tooling, update the affected wiki docs in the same change by rewriting the statements, not by appending notes.
- Add one line to `wiki/log.md` naming the docs you touched, and list new docs under Contents in `wiki/index.md`.
- User-visible changes between versions go into `changelog.md`, not into the wiki.

## Git

- Do not commit, push or publish unless asked.
