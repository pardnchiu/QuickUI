# Style Binding

This page covers binding data straight to inline styles with `:[CSS property]`.

## Syntax

```demo
<div id="app">
  <button :width="width" :background-color="color">Save</button>
</div>

<script>
  const app = new QUI({ id: "app", data: { width: "120px", color: "#3498db" } });
</script>
```

Result:

```html
<button style="width: 120px; background-color: #3498db;">Save</button>
```

| Rule | Description |
|---|---|
| Name | A kebab-case CSS property name whose camelCase form exists on `element.style` |
| Value | The data value or the attribute value itself, including units, for example `"120px"` |
| Prefix | Only `:`; `q-width` does not reach `style` and sets the `width` attribute instead |
| `:animation` | Written to `style.animation` like any other property, including `fade-in` and `expand`; the built-in [Render Effects](/effects) have been removed |

## Legacy Names

| Legacy | Status | Use instead |
|---|---|---|
| `:bg-*` such as `:bg-color`, `:bg-image` | Removed; `:bg-color` now sets a plain `bg-color` attribute | `:background-color`, `:background-image` |
| `:box-sahdow` | Removed | `:box-shadow` |
| camelCase such as `:borderRadius`, `:backgroundColor` | Not supported; HTML lowercases attribute names, so it becomes a plain attribute such as `borderradius` | `:border-radius`, `:background-color` |

See [Deprecations](/deprecations).
