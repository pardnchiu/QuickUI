# Render Effects

This page records the removal of the built-in render effects and shows how to get the same result with your own CSS.

## Removed

Removed in v1.0.0; v0.6.22 is the last version with built-in effects. QuickUI no longer injects any `<style>` into the page and no longer handles render effects. The following have no effect:

| Removed | Current behavior |
|---|---|
| `effect="fade-in"` / `effect="expand"` on the root element | The attribute stays on the element; no `show` class is added and no `min-height` is set |
| `mask` loading mask on the root element | The attribute stays on the element; no overlay is drawn |
| `animation="fade-in"` / `animation="expand"` on the root element | Ignored; the attribute stays on the element |
| `:animation="fade-in"` / `:animation="expand"` | Treated as ordinary [Style Binding](/style-binding) and written to `style.animation` |
| `:effect="circle"` on `<img :lazyload>` | No longer selects a loading spinner, see [Image Lazy Loading](/lazyload) |

See [Deprecations](/deprecations) for the full list of removed forms.

## Use Your Own CSS

Write the transition in your stylesheet and add a class in the `rendered` hook:

```demo
<style>
  #app { opacity: 0; transition: opacity 0.3s; }
  #app.ready { opacity: 1; }
</style>

<div id="app">
  <p>{{ message }}</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { message: "Hello QuickUI" },
    when: {
      rendered: () => $("app").classList.add("ready"),
    },
  });
</script>
```

The same approach covers expand and skeleton effects: style the initial state in CSS and switch it in `when.rendered`, see [Lifecycle](/lifecycle).
