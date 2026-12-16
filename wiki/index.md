---
okf_version: "0.2"
name: react-render-static
description: "Facts about the react-render-static monorepo: the renderer library and its API, rendering and serialization rules, the CLI, the repository layout, tooling and how to build, test and release."
knowledge_base_version: 1.4.0
---

# react-render-static knowledge base

This directory is an OKF-formatted knowledge base.

<!-- knowledge-base:authoring-guide:start -->
## Before you consider a task done

If you are an agent that just changed code or behavior in this repo, do not stop at the code change. Check whether anything you did is durable enough to belong here (a decision, an API shape, a gotcha, a root cause) and update this base before calling the task finished.

## Which base owns what

A repo can hold more than one base. A base is any directory whose `index.md` carries `okf_version`, usually `wiki`, `docs` or `knowledge`. Knowledge about a piece of code belongs in the nearest base walking up from that code: a package with its own base owns its knowledge and everything else falls to the base at the repo root.

## How to add or update knowledge here

This is a plain [OKF](https://github.com/GoogleCloudPlatform/open-knowledge-format/blob/main/SPEC.md) bundle: Markdown files with YAML frontmatter, versioned in git. No special tool is required to read or edit it. Any agent or person can create, edit or delete files here directly.

- **Concept docs** are any `.md` file in this directory (or subdirectories) other than `index.md` and `log.md`. Each one must start with frontmatter:
  ```yaml
  ---
  type: "Note"        # required, a freeform label such as "API Endpoint", "Runbook", "Decision" or "Playbook"
  title: "..."         # recommended
  description: "..."   # recommended, one sentence
  ---
  ```
- **Prefer editing an existing doc** over creating a near-duplicate one. Skim this directory first.
- **Link between docs** with normal Markdown links. Bundle-relative paths (e.g. `/topics/foo.md`) are preferred over `../` relatives.
- **Record changes in `log.md`**: add a dated, newest-first bullet describing what changed (see that file for the format).
- **List new docs in `index.md`** under Contents so a reader can find them from the entry point.
<!-- knowledge-base:authoring-guide:end -->

## Rules of this base

These rules apply to every doc in this directory and take precedence over the generic guide above.

- **Facts only.** A doc states what the project is and how it behaves right now, in the present tense. Every statement must be checkable against the code, the configuration or a command's output.
- **No decisions.** Do not record why something was chosen, which alternatives were considered or what is planned. There are no decision records here.
- **No history.** Do not describe how the project got to its current state, what it used to do or what changed between versions. Release notes live in [`changelog.md`](../changelog.md) at the repo root, outside this base.
- **Replace, do not append.** When behaviour changes, rewrite the affected statements so the doc describes the new state only.
- **`log.md` is the one exception.** It lists which docs of this base were added or edited and when, one line each, and nothing about the project itself.

## Contents

* [Overview](./overview.md) - what the project is, what the package contains and its requirements
* [Library API](./library-api.md) - the `render` function, its options, return value and errors
* [Rendering rules](./rendering-rules.md) - how nodes, tags, attributes and text become markup
* [React support](./react-support.md) - which React features render and how effects, Suspense and ids behave
* [TypeScript and JSX](./typescript-jsx.md) - how custom tags type-check in TSX files
* [CLI](./cli.md) - the `react-render-static` command, its options, file loading and exit codes
* [Architecture](./architecture.md) - the modules of the library and the CLI and how data flows through them
* [Repository](./repository.md) - layout, tooling, scripts, tests, conventions and publishing
* [Update log](./log.md) - which docs of this base changed and when
