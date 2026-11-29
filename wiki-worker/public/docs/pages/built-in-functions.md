# Built-in Functions

This page lists the five functions available inside `{{ }}` and the limits of each.

## Function List

| Function | Syntax | Result |
|---|---|---|
| `LENGTH()` | `{{ LENGTH(items) }}` | Length of an array or string; key count for objects |
| `CALC()` | `{{ CALC(price * 1.05) }}` | Arithmetic between a data value and a number literal |
| `UPPER()` | `{{ UPPER(name) }}` | Uppercase |
| `LOWER()` | `{{ LOWER(name) }}` | Lowercase |
| `DATE()` | `{{ DATE(timestamp, YYYY-MM-DD HH:mm) }}` | Formats a UNIX timestamp in seconds |

Function names must be uppercase and only one level is allowed; functions cannot be nested.

## `CALC()`

```demo
<div id="app">
  <p>{{ CALC(price * 1.05) }}</p>
  <p>{{ CALC(count + 1) }}</p>
</div>

<script>
  const app = new QUI({ id: "app", data: { price: 100, count: 1 } });
</script>
```

Supported operators: `+`, `-`, `*`, `/`.

## `UPPER()` / `LOWER()`

The value must be a string; a `null` or missing value throws a `TypeError`, see [Errors](#errors).

## `DATE()`

```demo
<div id="app">
  <p>{{ DATE(now, YYYY-MM-DD HH:mm:ss) }}</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { now: Math.floor(Date.now() / 1000) },
  });
</script>
```

| Token | Output |
|---|---|
| `YYYY` / `YY` | Four-digit / two-digit year |
| `MM` / `M` | Zero-padded / unpadded month |
| `DD` / `D` | Zero-padded / unpadded day |
| `HH` / `H` | 24-hour clock |
| `hh` / `h` | 12-hour clock |
| `mm` / `m`, `ss` / `s` | Minutes, seconds |
| `SSS` | Milliseconds |
| `A` / `a` | `AM` / `PM`, `am` / `pm` |
| `dddd` | Full weekday; 星期一 when the browser language contains `zh`, otherwise the English name (Monday) |
| `ddd` | Short weekday; 星期一 when the browser language contains `zh`, otherwise the English abbreviation (Mon) |

| Unsupported form | Result |
|---|---|
| `d` / `dd` | Not tokens; output literally |
| Nested path as the first argument, such as `DATE(post.ts, YYYY-MM-DD)` or a `:for` item field `DATE(item.ts, YYYY-MM-DD)` | Not recognized as `DATE()`; `{{ DATE(...) }}` stays as written. Use a top-level key, or a loop variable that is the timestamp itself |
| Format with characters other than letters, digits, spaces, `-`, `:` and `,`, such as `/` or `.` | Not recognized as `DATE()`; `{{ DATE(...) }}` stays as written |
| No format argument, `DATE(now)` | Throws, see [Errors](#errors) |

## Errors

When an expression throws while rendering, the console shows `[Internal] QUI: failed to render text block` (or `for`, `if`, `attr` block) followed by the error. Only that block stops updating and keeps its previous content: on the first render a text block shows the raw `{{ }}` and a `:for` / `:if` block shows nothing. Other blocks keep rendering.
