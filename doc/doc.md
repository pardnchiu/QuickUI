# QuickUI - Documentation
Last updated: 2026-11-29

> Back to [README](../README.md)

## Prerequisites

- A modern browser with ES2022, `Proxy`, `IntersectionObserver`, and `structuredClone` support
- Node.js and npm (only required for building from source)

## Installation

### Via npm

```bash
npm i @pardnchiu/quickui
```

### Via CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
```

Loading the script attaches three globals to `window`: `QUI`, `$`, and `_`.

### ESM

```javascript
import { QUI } from "@pardnchiu/quickui";
```

The `module` field in `package.json` points to `dist/QuickUI.esm.js`, which exports `export const QUI = window.QUI`.

### From Source

```bash
git clone https://github.com/pardnchiu/QuickUI.git
cd QuickUI
npm install
npm run build:once
```

`build:once` bundles `src/` into `src/QuickUI.debug.js` with `tsc`, then emits `dist/QuickUI.js` and `dist/QuickUI.esm.js` with Terser. The source uses native API names directly; the distribution bundles are still minified.

## Usage

### Basic: Interpolation

```html
<div id="app">
  <h1>{{ title }}</h1>
  <p>{{ user.name }}</p>
</div>

<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
<script>
  const app = new QUI({
    id: "app",
    data: {
      title: "Hello QuickUI",
      user: { name: "Pardn" },
    },
  });

  setTimeout(() => {
    app.data.title = "Updated";
  }, 1000);
</script>
```

`app.data` is a deep Proxy; assignments at any depth trigger an update.

### Conditional Rendering

```html
<div id="app">
  <p :if="status == active">Active</p>
  <p :else-if="status == pending">Pending</p>
  <p :else>Disabled</p>
  <p :if="count > 0">{{ count }} items</p>
  <p :if="name == empty">Name is missing</p>
</div>

<script>
  new QUI({
    id: "app",
    data: { status: "active", count: 3, name: "" },
  });
</script>
```

### Loop Rendering

```html
<div id="app">
  <ul>
    <li :for="item in items">{{ item }}</li>
  </ul>
  <ul>
    <li :for="(item, index) in items">{{ index }}: {{ item }}</li>
  </ul>
  <ul>
    <li :for="(key, value) in profile">{{ key }} = {{ value }}</li>
  </ul>
  <p>Total: {{ LENGTH(items) }}</p>
</div>

<script>
  new QUI({
    id: "app",
    data: {
      items: ["A", "B", "C"],
      profile: { name: "Pardn", role: "Developer" },
    },
  });
</script>
```

Arrays use `(value, index)`; objects use `(key, value)`. A source that is not an array or object renders nothing. In nested `:for`, inner items can read the outer loop's item and index names; when names collide, the inner loop wins, and outer loop variables take precedence over root data. Each `:for` and `:if` block not nested in another block is delimited by a pair of comment nodes, so the container's `childNodes` / `firstChild` include them.

On an outer loop, add `:key="item.id"` to the same element as `:for` to match items by ID. Otherwise QuickUI uses the array index or object key. Matching items with unchanged snapshots can keep and move their existing nodes. If the loop declares an index argument, that index is part of the snapshot. When `:key` resolves to nothing for an item, QuickUI logs `[Not found]` and uses the raw `:key` string as the key.

### Events and Two-way Binding

```html
<div id="app">
  <input type="text" :model="keyword" />
  <select :model="sort">
    <option value="asc">asc</option>
    <option value="desc">desc</option>
  </select>
  <button @click="search">Search</button>
  <p>{{ keyword }} / {{ sort }}</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { keyword: "", sort: "asc" },
    event: {
      search: (e) => {
        if (app.data.keyword.trim() === "") {
          console.warn("keyword is empty");
          return;
        }
        console.log("search", app.data.keyword, app.data.sort);
      },
    },
  });
</script>
```

`checkbox` and `radio` inputs are grouped by `name`, and the checked values are joined with `,` before being written back. `:model` binds only top-level keys; a nested path such as `form.name` logs `[Invalid]` and is not bound.

### Attribute and Style Binding

```html
<div id="app">
  <a :href="link" :title="tip">{{ UPPER(label) }}</a>
  <div :background-color="color" :hide="hidden">box</div>
  <div :html="snippet"></div>
  <p>{{ CALC(price * 1.05) }}</p>
  <p>{{ DATE(createdAt, YYYY-MM-DD HH:mm) }}</p>
</div>

<script>
  new QUI({
    id: "app",
    data: {
      link: "https://github.com/pardnchiu/QuickUI",
      tip: "repo",
      label: "quickui",
      color: "#3498db",
      hidden: false,
      snippet: "<strong>raw html</strong>",
      price: 100,
      createdAt: 1735660800,
    },
  });
</script>
```

### i18n

```html
<div id="app">
  <h1>{{ i18n.title }}</h1>
  <input :placeholder="i18n.hint" />
  <button @click="toEn">English</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    i18n: {
      zh: { title: "歡迎", hint: "請輸入" },
      en: "/locales/en.json",
    },
    event: {
      toEn: () => app.lang("en"),
    },
  });
  app.lang("zh");
</script>
```

String values are fetched as JSON. There is no default locale: nothing is translated until `lang()` selects one. `lang()` can be called right after construction; calls made before initialization are queued and applied once the dictionaries load. `lang()` returns nothing, so keep the instance in a variable before calling it (`const app = new QUI({...}).lang("zh")` leaves `app` undefined). `lang()` ignores locales that are not defined. When a translation is missing (no locale selected, missing key, or failed fetch), text and attributes show the raw `i18n.xxx` string. Attributes support only single-level keys; `:title="i18n.a.b"` logs `[Invalid]` and shows the raw string.

### External HTML Blocks, Lazy Images, and Inline SVG

```html
<div id="app">
  <temp :path="headerPath"></temp>
  <img :lazyload="cover" />
  <temp-svg :src="icon" class="icon"></temp-svg>
</div>

<script>
  new QUI({
    id: "app",
    data: {
      headerPath: "/components/header.html",
      cover: "/images/cover.jpg",
      icon: "/images/icon.svg",
    },
    option: { lazyload: true, svg: true },
  });
</script>
```

Failed images fall back to a default 404 image; failed SVG fetches replace the node content with `☒`. A failed `:path` fetch logs `[Unavailable]` (connection failure) or `[Upstream]` (non-2xx response) and removes that `<temp>`; a `:path` that is blank or resolves to blank is skipped. `<temp :path>` nodes inside loaded content are also expanded.

Place `<temp :path>` inside a conditional or loop block as a child; do not combine `:path` and `:if`, `:for`, or a conditional branch directive on the same `<temp>`.

QuickUI no longer provides the built-in fade and expand presets (`:effect` / `effect` and legacy `:animation` / `animation`) or loading masks (`:mask` / `mask`). Use your own CSS for those visuals. Lazy loading remains available independently.

### Lifecycle

```html
<script>
  const app = new QUI({
    id: "app",
    data: { ready: false },
    when: {
      before_render: () => {
        if (!navigator.onLine) {
          console.error("offline, skip render");
          return false;
        }
      },
      rendered: (sec) => console.log("rendered in", sec, "s"),
      before_update: () => console.log("before update"),
      updated: (sec) => console.log("updated in", sec, "s"),
    },
  });
</script>
```

Returning `false` from `before_render` or `before_update` aborts that render or update; `rendered` and `updated` receive the elapsed time in seconds.

### Render Function to DocumentFragment

```javascript
import { QUI } from "@pardnchiu/quickui";

const card = new QUI({
  render: () => `div.card[ h2[ "{{title}}" ] ]`,
  data: { title: "Card" },
  once: true,
  when: {
    rendered: () => {
      card
        .fragment()
        .then((fragment) => document.body.appendChild(fragment))
        .catch((err) => console.error("render failed", err));
    },
  },
});
```

Without `id`, the `render` output mounts onto a detached `<section class="QUIFragment">`; call `fragment()` to extract it and insert it yourself. `element` is assigned only after data initialization (including i18n fetches) completes, so call `fragment()` from `rendered` or later; calling it earlier logs `[Conflict]` and returns an empty `DocumentFragment`. The shorthand removes all whitespace inside double quotes (use `&#32;` for a space) and cannot express `:for`, `:if`, `:model`, or `<temp :path>`; use `q-` / `qe-` prefixes for attribute and event binding.

### Global Utilities `$` and `_`

```javascript
const root = $("#app");
if (root == null) {
  throw new Error("#app not found");
}

const list = _("ul.list", [
  _("li.item", "first"),
  _("li.item", { "data-id": "2", color: "red" }, "second"),
]);

root.appendChild(list);
```

## API Reference

### `new QUI(options)`

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | `string` | Conditional | ID of the element to bind; `render` is required when omitted |
| `render` | `() => string` | Conditional | Returns a shorthand string (`tag#id.class(attr: "value")[ children ]`); with `id`, it replaces that element's children as the template |
| `data` | `Record<string, any>` | No | Reactive data |
| `event` | `Record<string, Function>` | No | Event handlers referenced by name from `@event` |
| `i18n` | `Record<string, object \| string>` | No | Locale definitions; strings are treated as JSON file URLs |
| `once` | `boolean` | No | When `true`, data is not wrapped in a Proxy and renders once |
| `option.svg` | `boolean` | No | Enables `temp-svg` inlining, defaults to `true` |
| `option.lazyload` | `boolean` | No | Enables lazy image loading, defaults to `true` |
| `when` | `object` | No | Lifecycle hooks |

### Instance Members

| Member | Signature | Description |
|--------|-----------|-------------|
| `data` | `Record<string, any>` | Reactive data (a plain object when `once: true`) |
| `event` | `Record<string, Function>` | Event handler map |
| `element` | `Element` | Root element once initialized |
| `lang` | `lang(lang: string): void` | Selects or switches the locale; ignored when the locale is undefined; calls before initialization are queued |
| `fragment` | `fragment(): Promise<DocumentFragment>` | Re-renders and copies the root’s child nodes, excluding comment anchors |

### Lifecycle Hooks (`when`)

| Hook | Argument | Description |
|------|----------|-------------|
| `before_render` | none | Before the initial render; return `false` to abort |
| `rendered` | `sec: number` | After the initial render |
| `before_update` | none | Before a data-triggered update; return `false` to abort |
| `updated` | `sec: number` | After an update |
| `before_destroy` / `destroyed` | none / `sec: number` | Accepted, but `QUI` currently exposes no method that triggers destruction |

### Template Syntax

| Syntax | Description | Example |
|--------|-------------|---------|
| `{{ key }}` | Text interpolation with nested paths | `{{ user.name }}` |
| `{{ i18n.key }}` | Translation for the current locale | `{{ i18n.title }}` |
| `:for` | Loop | `item in items`, `(item, index) in items`, `(key, value) in obj` |
| `:key` | Outer-loop item identity; not emitted as an HTML attribute | `:key="item.id"` |
| `:if` / `:else-if` / `:elif` / `:else` | Conditional branches (must be adjacent siblings) | `:if="count > 0"` |
| `:model` | Two-way binding (`input` / `select` / `textarea`) | `:model="keyword"` |
| `@event` / `qe-event` | Event binding; the value names a function in `event` | `@click="search"` |
| `:html` | Sets `innerHTML` | `:html="snippet"` |
| `:id` / `:src` / `:alt` / `:href` | Writes the matching HTML attribute | `:href="link"` |
| `:hide` | Applies `display: none` when truthy | `:hide="hidden"` |
| `:<css-property>` | Writes inline style when the name belongs to `style` | `:background-color="color"` |
| `:<attr>` / `q-<attr>` | Any other attribute is written via `setAttribute` | `:title="tip"`, `q-title="tip"` |
| `:lazyload` | Defers image loading until the image enters the viewport | `:lazyload="cover"` |
| `<temp :path>` | Fetches external HTML and replaces the node | `<temp :path="headerPath">` |
| `<temp-svg :src>` | Inlines SVG on viewport entry, keeping `id`, `class`, and `onclick` | `<temp-svg :src="icon">` |

### Condition Operators

| Operator | Description |
|----------|-------------|
| (none) | Boolean check |
| `==` / `===` | String equality |
| `!=` / `!==` | String inequality |
| `>` / `<` / `>=` / `<=` | Numeric comparison |

When the right operand is `null`, `true`, `false`, or `empty`, it is treated as a special value that checks for `null`, truthy, falsy, or empty respectively. `empty` matches `null`, `undefined`, and `""`; `0` and `false` are not empty. In string comparisons, `null` and `undefined` compare as `""`, so `count == 0` matches `0`.

### Built-in Functions

| Function | Example | Description |
|----------|---------|-------------|
| `LENGTH()` | `{{ LENGTH(items) }}` | Array/string length or object key count |
| `CALC()` | `{{ CALC(price * 1.05) }}` | `variable operator number`, supporting `+ - * / %` |
| `UPPER()` | `{{ UPPER(name) }}` | Uppercase |
| `LOWER()` | `{{ LOWER(name) }}` | Lowercase |
| `DATE()` | `{{ DATE(ts, YYYY-MM-DD HH:mm) }}` | Formats a UNIX timestamp in seconds |

`DATE` formats accept only alphanumerics, `-`, `:`, `,`, and spaces. Available tokens: `YYYY`, `YY`, `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`, `h`, `mm`, `m`, `ss`, `s`, `SSS`, `a`, `A`, `dddd` (full weekday name), `ddd` (short weekday name). `d` and `dd` are not tokens and are output literally. The first argument must be a top-level key; a nested path such as `DATE(post.ts, YYYY-MM-DD)` or a format containing other characters such as `/` is not supported, and the expression renders as the raw `{{ DATE(...) }}`.

### Global Utilities

| Function | Signature | Description |
|----------|-----------|-------------|
| `$` | `$(text: string): HTMLElement \| null` | `#` prefix uses `getElementById`; text containing `.`, `[`, or `]` uses `querySelector`; otherwise tries ID first, then selector |
| `_` | `_(tag: string, attrs?: object, children?: string \| number \| Array)` | Creates an element; `tag` supports `div#id.class` notation and hyphenated names such as `my-card`, and `temp` creates a `DocumentFragment` |

In `_`, the `attrs` keys `value`, `innerText`, `innerHTML`, `textContent`, and `contentEditable` are set as properties; `color`, `backgroundColor`, `width`, `height`, `display`, and `float` go to `style`; all others use `setAttribute`. String or number `children` become `innerHTML` (or `src` for `img`/`source`); array `children` append strings, numbers, and any `Node` in order. With two arguments, a string, number, or array is treated as `children`, and anything else as `attrs`.

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
