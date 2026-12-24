# Loop Rendering

This page explains how `:for` expands arrays and objects, and which variables are reachable inside a loop.

## Arrays

```demo
<ul id="app">
  <li :for="item in items">{{ item }}</li>
  <li :for="(item, index) in items">{{ index }}. {{ item }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { items: ["A", "B", "C"] } });
</script>
```

| Syntax | Variables |
|---|---|
| `item in list` | `item` is the element |
| `(item, index) in list` | Adds a zero-based `index` |

## Objects

```demo
<ul id="app">
  <li :for="(key, value) in user">{{ key }}: {{ value }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { user: { name: "Pardn", role: "Developer" } } });
</script>
```

The first variable is the key and the second is the value; with a single variable you only get the key.

## Source Types

| Value of the source | Result |
|---|---|
| Array | One copy per element |
| Object | One copy per key |
| String, `null`, missing or any other value | Nothing is rendered; the same applies to a `:for` nested inside another `:for` or `:if` |

`:path` on the same element as `:for` logs `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element` and `:path` is ignored; put the `<temp :path>` inside the looped element, see [Block Insertion](/block-insertion).

## Scope

| Reachable | Description |
|---|---|
| Loop variables | `item`, `index` (or `key`, `value`) |
| Source collection | Read from root data under the same name, for example `items` |
| Root data | Looked up in `app.data` when the loop scope has no match |
| Outer loop variables | The inner body of a nested loop can read the outer item and index; when the names clash the inner variable wins, and outer variables win over root data |

```demo
<div id="app">
  <div :for="(group, g) in groups">
    <h3>{{ group.name }}</h3>
    <p :for="(member, m) in group.members">{{ g }}-{{ m }} {{ group.name }}: {{ member }}</p>
  </div>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: {
      groups: [
        { name: "Frontend", members: ["Pardn", "Chiu"] },
        { name: "Backend", members: ["Ching-Wei"] },
      ],
    },
  });
</script>
```

Both the inner source path `group.members` and `{{ group.name }}` / `{{ g }}` inside the inner element use the outer loop variables.

## Item Keys `:key`

`:key` gives each item an identity. On update, items whose key and content are unchanged keep their existing DOM nodes, and only new or changed items are rendered again.

```demo
<ul id="app">
  <li :for="user in users" :key="user.id">{{ user.name }}</li>
</ul>

<script>
  let first = null;
  const app = new QUI({
    id: "app",
    data: { users: [{ id: 1, name: "Pardn" }, { id: 2, name: "Chiu" }] },
    when: {
      rendered: () => {
        first = document.querySelector("#app li");
        app.data.users = [{ id: 0, name: "New" }, ...app.data.users];
      },
      updated: () => {
        console.log("reused:", document.querySelectorAll("#app li")[1] === first);
      },
    },
  });
</script>
```

| Rule | Description |
|---|---|
| Value | A path read from the loop variables, for example `user.id`; root data is not consulted |
| Without `:key` | The index is the key, so inserting or removing an item re-renders every item after it |
| Missing value | Logs `[Not found] :key: "user.id" not found in item, using it as plain text` and uses the raw expression as the key |
| Duplicate keys | Told apart by order of appearance; nothing is reported |
| Output | `:key` is not written to the element as an attribute |
| Index variable | With `(item, index)`, an item whose index changes is rendered again |
| Other data | When the item template reads root data other than the source, such as `{{ title }}`, changing that data re-renders every item |
| Nested loops | Only the outermost `:for` uses `:key`; a `:for` inside another `:for` or `:if` is rendered again together with its parent |

## Rendered Output

Each top-level `:for` is rendered between two comment nodes, `<!--:for-->` and `<!--/:for-->`, so `childNodes` and `firstChild` of the parent also return these comments. `fragment()` skips comments.
