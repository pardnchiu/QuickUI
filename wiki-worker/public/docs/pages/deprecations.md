# Deprecations

This page lists forms that have been removed, along with their replacements.

## Removed

Every form on this page was Removed in v1.0.0; v0.6.22 is the last version that still handles them.

### Lifecycle

Only the `when` object with snake_case names is handled; hooks written any other way no longer fire.

| Removed | Use instead |
|---|---|
| A `lifecycle: { ... }` object | `when: { ... }` |
| Hooks at the top level of the options (such as `new QUI({ rendered() {} })`) | Move them into `when` |
| `beforeRender` | `before_render` |
| `beforeUpdate` | `before_update` |
| `beforeDestroy` | `before_destroy` |

```javascript
new QUI({
  id: "app",
  when: {
    before_render: () => {},
  },
});
```

See [Lifecycle](/lifecycle).

### Locale

| Removed | Use instead |
|---|---|
| The `i18nLang` option | Call `app.lang("zh")` after `new QUI(...)`; there is no default locale |

See [i18n](/i18n).

### Style Binding

| Removed | Use instead |
|---|---|
| `:bg-*` such as `:bg-color`, `:bg-image`, `:bg-size` (now set a plain `bg-color` attribute) | `:background-color`, `:background-image`, `:background-size` |
| `:box-sahdow` (legacy misspelled name) | `:box-shadow` |
| camelCase style names such as `:borderRadius`, `:backgroundColor` (HTML lowercases attribute names, so they become plain attributes) | `:border-radius`, `:background-color` |

Standard kebab-case CSS property names are unaffected; see [Style Binding](/style-binding).

### Render Effects

| Removed | Use instead |
|---|---|
| `effect="fade-in"`, `effect="expand"`, `mask` and `animation="fade-in"` / `animation="expand"` on the root element | Your own CSS, see [Render Effects](/effects) |
| `:effect="circle"` loading spinner for `:lazyload` | Your own CSS on the `<img>` |

These attributes now stay on the element with no effect, and `:animation` is ordinary style binding.

### Instance Properties

| Removed | Use instead |
|---|---|
| `isScheduled`, `lazyloadObserver` | None; reading them returns `undefined` |
| `body` | `element` |
