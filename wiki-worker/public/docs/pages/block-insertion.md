# Block Insertion

This page covers loading an external HTML file into the template with `<temp :path>`.

## Syntax

```demo
<div id="app">
  <temp :path="/components/header.html"></temp>
  <temp :path="footerUrl"></temp>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { title: "QuickUI", footerUrl: "/components/footer.html" },
  });
</script>
```

The content of `header.html` replaces the `<temp>` element itself; inserted content can use `{{ }}`, `:for`, `:if` and every other directive.

## Rules

| Rule | Description |
|---|---|
| Tag | `:path` only works on `<temp>` |
| Path | Looked up as a data key first, otherwise used as the URL |
| Same element as a directive | `:path` together with `:for`, `:if`, `:else-if`, `:elif` or `:else` on one element logs `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element` and `:path` is ignored; put the `<temp :path>` inside that element |
| Outside `:for` / `:if` | Loaded once at initialization, before any directive is processed; changing data later does not load it again |
| Inside `:for` / `:if` | Loaded each time that block or item is rendered, after `:for` and `:if`, then `:for` and `:if` run again on the inserted content; the path can use loop variables; caching is left to the browser HTTP cache |
| Nested `:path` | A `<temp :path>` inside loaded content is always expanded; a file that loads itself loops forever |
| Blank path | An empty `:path`, or one whose data value is blank, is skipped and the `<temp>` element is left empty |
| Environment | Requires an HTTP server; `fetch` fails under `file://` |

## Failure Cases

| Case | Result |
|---|---|
| A 404 or other non-2xx status | Logs `[Upstream] :path: "/components/header.html" responded HTTP 404` and removes that `<temp>` |
| Network error or CORS rejection | Logs `[Unavailable] :path: "/components/header.html" failed to connect` and removes that `<temp>` |

A failed load only removes its own `<temp>`; the rest of the component keeps rendering. Before deploying, make sure every `:path` points to a file that exists.
