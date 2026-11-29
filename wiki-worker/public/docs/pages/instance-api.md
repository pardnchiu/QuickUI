# Instance API

This page lists the methods and properties available on the instance returned by `new QUI()`.

## Methods

| Method | Signature | Description |
|---|---|---|
| `lang` | `lang(code: string): void` | Sets the locale and updates every `i18n.` binding; ignored when `code` is not in `i18n` |
| `fragment` | `fragment(): Promise<DocumentFragment>` | Renders once more and returns a copy of the root element's child nodes |

### `lang()`

```javascript
const app = new QUI({
  id: "app",
  i18n: { en: { title: "Hello" }, zh: { title: "你好" } },
});
app.lang("en");
```

| Rule | Description |
|---|---|
| No default locale | Until `lang()` is called, no locale is selected and every `i18n.` key shows as raw text, for example `i18n.title` |
| Before initialization | The call is queued and applied once i18n finishes loading, if `code` is defined; calling it right after `new QUI()` or chained as `new QUI({...}).lang("en")` both work |
| Return value | `undefined`; when chaining, the instance is not returned, so keep a reference first if you need it |
| `once: true` | The locale value changes but nothing re-renders |

### `fragment()`

```demo
<script>
  const card = new QUI({
    render: () => `div.card[ h2[ "{{title}}" ] ]`,
    data: { title: "QuickUI" },
    when: {
      rendered: async () => {
        document.body.append(await card.fragment());
      },
    },
  });
</script>
```

| Rule | Description |
|---|---|
| Rendering | Recomputes every binding block once, without calling `before_update` / `updated` |
| Text nodes | Leading and trailing whitespace is trimmed |
| Comment nodes | The `:for` / `:if` comment markers are skipped |
| Return value | A copy; changing it does not affect the instance and it receives no further updates |
| When to call | After `rendered`, so data is ready; called before initialization it logs `[Conflict] QUI: not initialized yet, cannot call fragment()` and returns an empty `DocumentFragment` |

## Properties

| Property | Type | Description |
|---|---|---|
| `data` | `Proxy` | Reactive data, see [Reactive Data](/reactive-data) |
| `event` | `Record<string, Function>` | The original `event` option object |
| `element` | `Element` | The mounted root element; the `QUIFragment` section when there is no `id` |

`data`, `event` and `element` are assigned only after i18n finishes loading. `isScheduled` and `lazyloadObserver` were removed and read as `undefined`; see [Deprecations](/deprecations).
