<p align="center">
<strong>A ZERO-DEPENDENCY UI FRAMEWORK THAT RUNS WITHOUT A BUILD STEP</strong>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@pardnchiu/quickui"><img src="https://img.shields.io/npm/v/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="npm"></a>
<a href="https://www.jsdelivr.com/package/npm/@pardnchiu/quickui"><img src="https://img.shields.io/jsdelivr/npm/hm/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="Downloads"></a>
<a href="https://www.npmjs.com/package/@pardnchiu/quickui"><img src="https://img.shields.io/npm/l/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="License"></a>
</p>

***

> A vanilla JavaScript framework with block-based rendering, data binding in plain HTML templates, and runtime i18n

> [!NOTE]
> QuickUI was split out of [PDRenderKit](https://github.com/pardnio/RenderJS) (now [RenderJS](https://renderjs.pardn.io/)) in 2024, taking its lightweight front-end framework concept and first rewriting it with a virtual DOM; since v1.0.0 it renders by updating individual binding blocks.

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [License](#license)
- [Author](#author)

## Features

> `npm i @pardnchiu/quickui`

- **Zero dependencies, no build step** — A single script tag adds QuickUI to an existing page using native browser APIs.
- **Declarative HTML templates** — Interpolation, loops, conditionals, two-way binding, and event binding live directly in HTML attributes, so the template is the page itself.
- **Batched Proxy reactivity** — Deep data mutations recompute only affected binding blocks and apply changes on the next animation frame.
- **Runtime i18n switching** — Locales accept either inline objects or JSON file URLs, and a single language switch re-renders both text and attributes.
- **Built-in lazy images and inline SVG** — IntersectionObserver defers image loading and inlines external SVGs as stylable nodes when they enter the viewport.

## Architecture

```mermaid
graph TB
    A[HTML Template / render Function] --> B[Binding Blocks and Dependency Index]
    D[Proxy Reactive Data] --> C[Partial Updates]
    E[i18n Locale Data] --> D
    B --> C
    G[Lifecycle] -.-> C
    C -->|requestAnimationFrame| F[Real DOM]
    F --> H[Lazy Images / Inline SVG]
```

## License

This project is licensed under the [MIT LICENSE](https://github.com/pardnchiu/QuickUI/blob/main/LICENSE).

## Author

Just [open an issue](https://github.com/pardnchiu/QuickUI/issues/new) to share an idea.

<a href="https://github.com/pardnchiu/QuickUI/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pardnchiu/QuickUI&cache_bust=2026-11-29" alt="QuickUI contributors" />
</a>

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
