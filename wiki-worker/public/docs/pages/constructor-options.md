# Constructor Options

This page lists every option accepted by `new QUI(options)`, with its type, default, and how options interact.

## Type

```typescript
new QUI(options: {
  id?: string;
  render?: () => string;
  data?: Record<string, any>;
  event?: Record<string, Function>;
  i18n?: Record<string, string | object>;
  once?: boolean;
  option?: { svg?: boolean; lazyload?: boolean };
  when?: {
    before_render?: () => boolean | void;
    rendered?: (sec: number) => void;
    before_update?: () => boolean | void;
    updated?: (sec: number) => void;
    before_destroy?: () => boolean | void;
    destroyed?: (sec: number) => void;
  };
})
```

## Options

| Option | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | None | ID of the element used as template and mount point |
| `render` | `() => string` | None | Returns a [Render Shorthand](/render-shorthand) string |
| `data` | `object` | `{}` | Reactive data, see [Reactive Data](/reactive-data) |
| `event` | `object` | `{}` | Event handlers, see [Event Binding](/event-binding) |
| `i18n` | `object` | None | Locale objects or JSON URLs, see [i18n](/i18n) |
| `once` | `boolean` | `false` | When `true`, data is not wrapped in a Proxy and renders once |
| `option.svg` | `boolean` | `true` | Enables [SVG Inlining](/svg-inline) |
| `option.lazyload` | `boolean` | `true` | Enables [Image Lazy Loading](/lazyload) |
| `when` | `object` | None | [Lifecycle Hooks](/lifecycle) |

The `i18nLang` option was removed and is ignored. There is no default locale; select one with [`lang()`](/instance-api), which can be called right after `new QUI()`.

## Combining `id` and `render`

| `id` | `render` | Result |
|---|---|---|
| Set | Not set | The element's content is the template and the element is updated in place |
| Set | Set | The output of `render()` replaces the element's content and becomes the template |
| Not set | Set | A detached `<section class="QUIFragment">` is created; get the result with [`fragment()`](/instance-api) |
| Not set | Not set | `[Invalid] id: not provided` is logged and the instance does not render |
| Points to a missing element | Any | `[Not found] element: does not exist` is logged and the instance does not render |

## Interactions

| Combination | Result |
|---|---|
| `once: true` + `app.lang()` | The locale value changes but nothing re-renders |
| `option.lazyload: false` + `:lazyload` in the template | That block logs `[Internal] QUI: failed to render <kind> block`; other blocks still render |
| `option.svg: false` + `<temp-svg :src>` in the template | That block logs `[Internal] QUI: failed to render <kind> block`; other blocks still render |
| No `when` | No hooks run; a `lifecycle` object, top-level hooks and camelCase names are no longer read (see [Deprecations](/deprecations)) |
