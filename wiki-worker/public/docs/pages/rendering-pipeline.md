# Rendering Pipeline

This page walks through the steps a render takes from template to real DOM, and how each update picks and applies the blocks that changed.

## Initialization

| Step | Behavior |
|---|---|
| 1 | Resolve the element by `id`; with no `id` but a `render` function, create a detached `<section class="QUIFragment">` |
| 2 | Load `i18n` (string values are fetched); apply a locale queued by an earlier `lang()` call when it is defined in `i18n`; only then are `app.data`, `app.event` and `app.element` assigned |
| 3 | Enable the SVG and lazyload listeners according to `option`, create the `Lifecycle` from `when` and run the initial render |
| 4 | When `render` is given, replace the element's content with its output |
| 5 | Load every `<temp :path>` that is not inside a `:for` / `:if` element, repeating until none is left |
| 6 | Scan the template into binding blocks: `:for` and `:if` groups are replaced by a pair of comment markers, `{{ }}` text nodes and bound attributes are recorded in place |
| 7 | Index each block by the top-level data keys it references, then render every block |

If the element is missing, or neither `id` nor `render` is given, `[Not found] element: does not exist` or `[Invalid] id: not provided` is logged and the instance renders nothing.

## Binding Blocks

| Block | Created from | On update |
|---|---|---|
| `for` | An element with `:for`, replaced by `<!--:for-->` and `<!--/:for-->` | Items are matched by [`:key`](/loop-rendering) (or index / object key); items whose data snapshot is unchanged keep their nodes, others are re-expanded; when a key used inside the item template other than the item itself changes, every item is re-expanded |
| `if` | An element with `:if` plus the `:else-if` / `:elif` / `:else` siblings that follow it, replaced by `<!--:if-->` and `<!--/:if-->` | The group is re-expanded and the nodes between the markers are replaced |
| `text` | A text node containing `{{ }}` | The text is recomputed and written only when it differs |
| `attr` | An element with bound attributes (`:`, `q-`, `@`, `qe-` prefixes or an `i18n.` value) | Each attribute is recomputed and applied only when its value differs; `:model` binds only during the initial render |

`:for` / `:if` blocks are expanded through the vDOM from a clone of their template, using a `JSON.parse(JSON.stringify(app.data))` snapshot; inside them `:for` → `:if` → `<temp :path>` run in order, then `:for` and `:if` run again on content inserted by `:path`. Text and attribute blocks outside them read `app.data` directly.

## Each Update

| Stage | Behavior |
|---|---|
| Collect | Each write records its top-level key; writes made in the same task are merged into one update |
| Select | Only blocks indexed under a changed key are recomputed; `{{ i18n.* }}` and `i18n.` attributes are indexed under the locale, so `lang()` updates them |
| Plan | New nodes for `for` / `if` blocks are built off-screen |
| Apply | All block changes are applied together inside the next `requestAnimationFrame` |

A block that throws while planning or applying logs `[Internal] QUI: failed to render <kind> block`; the other blocks still render.

Render effects (`effect` fade-in / expand, `mask`, root `animation`) were removed and are no longer applied after rendering; see [Deprecations](/deprecations).

## Edge Cases

| Situation | Result |
|---|---|
| Inserting at the front of a list | Without `:key`, items are matched by index, so every item after the insertion point is re-expanded; with `:key`, existing items keep their nodes and only move |
| Reading the root with `childNodes` / `firstChild` | The comment markers of `:for` / `:if` blocks are included |
| `<script>` inside a `:for` / `:if` template | Moved to `<head>` while the block is expanded; skipped when an existing `<script>` has the same `src` or content |
| Values the snapshot cannot serialize | Functions, `Date`, `Map` and similar values are not available inside `:for` / `:if` blocks; convert them to strings or numbers first |
