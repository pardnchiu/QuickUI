# Image Lazy Loading

This page covers how `:lazyload` loads an image only when it enters the viewport, and which fallback image is used on failure.

## Syntax

```demo
<div id="app">
  <img :lazyload="photo" width="240" />
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { photo: "/static/image/cover.png" },
  });
</script>
```

| Stage | Behavior |
|---|---|
| Initial render | `src` is set to a transparent placeholder (`:effect` no longer changes it) |
| Enters the viewport | `IntersectionObserver` fires, sends `HEAD` then `GET`, and sets `src` to a blob URL |
| Afterwards | The `lazyload` attribute is removed; other attributes such as `effect` stay |
| Later renders | An image still waiting to load gets a spinning loader as `src` and is observed again; any other image, including ones created after the first render (such as new `:for` items), gets `src` directly without lazy loading |

`<img>` elements already on the page with a `lazyload="url"` attribute, even if QuickUI did not render them, are observed too each time a QUI instance initializes, so images added to the page later are picked up by the next instance.

## Failure Handling

| Case | `src` |
|---|---|
| A `TypeError` with the message `Load failed` (Safari's CORS failure) or an image `Event` | The original URL is used directly |
| Any other error (including 404, and CORS failures in browsers with a different message such as Chrome) | `https://cdn.jsdelivr.net/gh/pardnchiu/PDRenderKit@latest/static/image/404.svg` |

For cross-origin images, make sure the server sends CORS headers, otherwise Chrome shows the 404 fallback.

## Disabling

```javascript
new QUI({ id: "app", option: { lazyload: false } });
```

With it disabled, this instance creates no listener. If no other instance has created one, `:lazyload` in the template fails because the observer does not exist: that element's bindings log an `[Internal]` error while the rest of the page still renders. Use `:src` instead.
