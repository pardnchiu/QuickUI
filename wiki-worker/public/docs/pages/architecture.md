# Architecture

This page shows how QuickUI's modules are layered and where each one lives in the source, in a single overview diagram, plus how QuickUI relates to similar libraries.

## System Overview

```mermaid
graph TB
    T["Template: element referenced by id / render()"] --> S["Load :path, scan for / if / text / attr blocks"]
    S --> X["Index blocks by top-level data key"]
    D["data (Proxy) / lang()"] -->|"set records the changed key"| L["Lifecycle: schedule update"]
    L --> Q["Select blocks indexed by changed keys"]
    X --> Q
    Q -->|"for / if"| V["vDOM: expand block template"]
    Q -->|"text / attr"| R
    V -->|"requestAnimationFrame"| R["Real DOM"]
    R --> O["Listeners: lazyload / temp-svg"]
```

## Layers

| Layer | Source | Responsibility |
|---|---|---|
| Entry | `src/model` (`QUI.ts`) | Creates the instance, loads i18n, wraps reactive data, scans the template into binding blocks indexed by top-level data key, applies block updates, handles attribute and event binding |
| Virtual DOM | `src/model` (`vDOM.ts`) | Expands the template of a `:for` / `:if` block: turns elements into `tag` / `props` / `children` / `data`, expands `:for`, `:if`, `:path`, replaces `{{ }}`; it does not diff |
| Lifecycle | `src/model` (`Lifecycle.ts`) | Wraps the timing of the initial render and updates, runs `when` hooks, merges writes made in the same task into one update (debounce 0) |
| Utilities | `src/function` | `createReactiveObject`, `htmlParser`, `createElement`, `getElement`, `calc`, `dateFormat` and more |
| Listeners | `src/listener` | `IntersectionObserver`-driven image lazy loading and SVG inlining |
| Shared constants | `src/*.ts` | Regular expressions, directive names, error messages, lazyload placeholder images |

`tsc` concatenates every file into one script, `src/QuickUI.debug.js`, through the `outFile` setting in `tsconfig.json`; there are no module imports. Public names are attached to the global object as `window.QUI`, `window._` and `window.$`.

## Cross-cutting Principles

| Principle | Implementation |
|---|---|
| Zero dependencies | Only native browser APIs (`Proxy`, `fetch`, `IntersectionObserver`, `requestAnimationFrame`) |
| The template is the DOM | Templates are plain HTML on the page with no compile step; elements outside `:for` / `:if` stay in place and only their bound text and attributes change |
| Block-level updates | Only blocks that reference a changed top-level data key are recomputed; `:for` / `:if` blocks are marked by comment nodes and re-expanded from their cloned templates |
| Data snapshots | Each update takes a snapshot with `JSON.parse(JSON.stringify(data))` for `:for` / `:if` blocks, so functions, `Date` objects and `undefined` never reach them |
| Batched writes | All block changes of one update are applied together inside `requestAnimationFrame` |
| Error isolation | A block that fails to render logs `[Internal] QUI: failed to render <kind> block`; the other blocks still render |
| Messages | Errors and logs are English, formatted `[label] target: reason` (e.g. `[Not found] :key: "id" not found in item, using it as plain text`), and printed directly with `console.*` |

### Relation to Similar Libraries

| Library | Its stated positioning | How QuickUI relates |
|---|---|---|
| htmx | Gives HTML access to AJAX, CSS Transitions, WebSockets and Server Sent Events through attributes | Both load from one script tag and are driven by HTML attributes; htmx swaps in HTML returned by the server, while QuickUI renders on the client from a JavaScript `data` object |
| Vue.js | The Progressive JavaScript Framework | QuickUI's attribute style (`:if`, `:for`, `:model`, `@click`) reads much like Vue templates; QuickUI has no component system and uses the page's own HTML as the single template |
| Preact | Fast 3kB alternative to React with components and a virtual DOM | Preact describes UI as components and diffs a virtual DOM; QuickUI does not diff, it updates the binding blocks found in plain HTML and matches `:for` items by `:key` |
| Alpine.js | A rugged, minimal framework for composing behavior directly in your markup | Both put behavior in markup and need no build step; QuickUI updates only the binding blocks that depend on changed data and ships runtime i18n, image lazy loading and SVG inlining |

## Further Reading

- Render flow in detail: [Rendering Pipeline](/rendering-pipeline)
- Change detection: [Reactive Data](/reactive-data)
- Per-module diagrams: [doc/architecture.md](https://github.com/pardnchiu/QuickUI/blob/main/doc/architecture.md)
