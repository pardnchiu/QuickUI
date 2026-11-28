# QuickUI - Architecture
Last updated: 2026-11-29

> Back to [README](../README.md)

## Overview

```mermaid
graph TB
    A["Existing DOM or render shorthand"] --> S["Import :path and scan bindings"]
    S --> I["Index blocks by top-level key"]
    P["Proxy data and locale"] --> L["Schedule and collect changed keys"]
    L --> Q["Select bindings and plan updates"]
    I --> Q
    Q -->|for / if| V["vDOM expands block templates"]
    Q -->|text / attr| J["Apply on animation frame"]
    V --> J
    J --> D["Real DOM"]
    D --> O["Lazy images and inline SVG"]
```

## Module: Template Parser (htmlParser)

Parses the shorthand string returned by `render` (`tag#id.class(attr)[children]`) into a `DocumentFragment`. QUI mounts it before scanning for binding blocks.

```mermaid
graph LR
    subgraph htmlParser
        A[Shorthand String] --> B[Parse Tag / id / class]
        B --> C[Parse Attributes]
        C --> D[Recursively Parse Children]
        D --> E[DocumentFragment]
    end
    E --> F[QUI Binding Scan]
```

## Module: vDOM

`vDOM` expands a selected structural block from cloned template nodes and a data snapshot. QUI then builds real nodes from the result.

```mermaid
graph TB
    A["Clone templates and apply loop scope"] --> B[updateChildren]
    B --> C["Expand :for and resolve :if"]
    C --> D["Fetch external HTML via :path"]
    D --> E["Run :for and :if again"]
    E --> F["Resolve text interpolation and i18n"]
    F --> G["QUI builds nodes and applies bindings"]
```

## Module: QUI Core

QUI indexes `for`, `if`, `text`, and `attr` blocks by top-level data keys. Comment anchors mark structural blocks. A loop matches by `:key` (or by array index or object key) and reuses nodes when the item snapshot still matches and other template dependencies have not changed. Conditional blocks replace their rendered nodes; text and attributes update in place. A block that fails to render logs `[Internal]` while the other blocks still render. Errors and logs are printed directly through `console.*` in the `[Label] target: reason` format.

```mermaid
graph TB
    A["Scan root and children"] --> B["Register blocks and dependencies"]
    B --> C[updateVdom]
    K["Changed keys or full render"] --> C
    C --> D["Match loop keys and compare snapshots"]
    C --> E["Render affected conditional branches"]
    C --> F["Resolve changed text and attributes"]
    D --> J[requestAnimationFrame]
    E --> J
    F --> J
    J --> R["Reuse, move, replace or update nodes"]
```

## Module: Reactive Data

`createReactiveObject` wraps data in recursive Proxies and reports the changed path to trigger an update.

```mermaid
graph LR
    subgraph createReactiveObject
        A[get] -->|Value Is Object| B[Wrap in Proxy Recursively]
        C[set] -->|Old and New Differ| D[callback]
    end
    D --> K["Record top-level data key"] --> E[Lifecycle.update]
```

## Module: Lifecycle

Wraps rendering and updates with abortable pre-hooks and timed post-hooks. `Lifecycle` also implements an internal destroy flow, but QUI does not expose it.

```mermaid
graph TB
    subgraph Lifecycle
        A[render] --> A1[before_render] --> A2[Run Render] --> A3[rendered Elapsed Seconds]
        B[update] --> B0[Reset Timer with 0 ms Delay] --> B1[before_update] --> B2[Run Update] --> B3[updated Elapsed Seconds]
        C[destroy] --> C1[before_destroy] --> C2[Run Destroy] --> C3[destroyed Elapsed Seconds]
    end
```

## Module: Listeners

Uses IntersectionObserver to defer images and SVGs until they enter the viewport. QuickUI no longer injects styles for the legacy render effects or loading masks.

```mermaid
graph TB
    subgraph LazyloadListener
        A[img lazyload] --> B{In Viewport}
        B --> C[check200]
        C -->|Success| D[Set src]
        C -->|Failure| E[Default 404 Image]
    end
    subgraph SVGListener
        F[temp-svg src] --> G{In Viewport}
        G --> H[Fetch SVG Text]
        H -->|Success| I[Replace with svg Node Keeping id class onclick]
        H -->|Failure| J[Set Content to ☒]
    end
```

## Module: Global Utilities

```mermaid
graph LR
    subgraph window
        A[window.QUI] --> A1[QUI Class]
        B[window.$] --> B1[getElement]
        C[window._] --> C1[createElement]
    end
    B1 --> D[getElementById / querySelector]
    C1 --> E["tag#id.class Parsing / Attributes / Children"]
```

## Data Flow

```mermaid
sequenceDiagram
    participant U as User Code
    participant Q as QUI
    participant L as Lifecycle
    participant V as vDOM
    participant D as Real DOM
    U->>Q: new QUI(options)
    opt lang() called before initialization
        U->>Q: lang("xx")
        Q->>Q: Queue locale, apply after dictionaries load
    end
    Q->>L: render
    L->>Q: Import templates, index bindings, and render all blocks
    Q->>V: Expand structural block templates
    V-->>Q: Expanded template tree
    Q->>D: Apply on requestAnimationFrame
    U->>Q: app.data.x = y
    Q->>L: Record x and schedule update
    L->>Q: Select blocks indexed by x
    opt Affected structural blocks need new nodes
        Q->>V: Expand affected templates
        V-->>Q: Expanded template tree
    end
    Q->>D: Apply selected updates on requestAnimationFrame
```

## State Machine

```mermaid
stateDiagram-v2
    [*] --> Initializing: new QUI
    Initializing --> Rendering: i18n and data ready
    Rendering --> Idle: rendered
    Rendering --> Idle: before_render returns false
    Idle --> Debouncing: data change
    Debouncing --> Debouncing: change before timer fires
    Debouncing --> Updating: timer fires
    Updating --> Idle: updated
    Updating --> Idle: before_update returns false
```

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
