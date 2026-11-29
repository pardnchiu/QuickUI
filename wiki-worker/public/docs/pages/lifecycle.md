# Lifecycle Hooks

This page covers when each hook in the `when` option fires, what it receives, and how to cancel a render.

## Syntax

```demo
<div id="app">
  <p>{{ count }}</p>
  <button @click="add">+1</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { count: 0 },
    event: {
      add: () => app.data.count++,
    },
    when: {
      before_render: () => {},
      rendered: (sec) => console.log("rendered in", sec),
      before_update: () => app.data.count < 10,
      updated: (sec) => console.log("updated in", sec),
    },
  });
</script>
```

## Hook List

| Hook | Fires | Argument | Returning `false` |
|---|---|---|---|
| `before_render` | Before the initial render | None | Cancels the initial render; the raw template stays on screen |
| `rendered` | After the initial render reaches the DOM | Duration in seconds | No effect |
| `before_update` | After a data change, once the current task ends | None | Cancels this update; the recorded changes are applied with the next update |
| `updated` | After the update reaches the DOM | Duration in seconds | No effect |
| `before_destroy` | Never fires in the current version | None | None |
| `destroyed` | Never fires in the current version | None | None |

`before_destroy` and `destroyed` are accepted, but `QUI` has no public destroy method, so they are never called.

## Rules

| Rule | Description |
|---|---|
| Cancelling | Only a synchronous `false` cancels; an `async` function returns a Promise and cannot cancel |
| Update batching | Multiple writes made in the same task trigger `before_update` / `updated` once; the update is applied on the next animation frame |
| Reading data | `app.data` is ready from `rendered` onward, see [Reactive Data](/reactive-data) |

## Removed Forms

Hooks are read only from `when` with the snake_case names above. Hooks placed in a `lifecycle` object, at the top level of the options, or named in camelCase (`beforeRender`, `beforeUpdate`, `beforeDestroy`) were removed and no longer fire; see [Deprecations](/deprecations).
