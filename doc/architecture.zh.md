# QuickUI - 架構
最後更新：2026-11-29

> 返回 [README](./README.zh.md)

## 概覽

```mermaid
graph TB
    A["既有 DOM 或 render 簡寫"] --> S["匯入 :path 並掃描綁定"]
    S --> I["依頂層鍵索引區塊"]
    P["Proxy 資料與語系"] --> L["排程並收集變動鍵"]
    L --> Q["選取綁定並規劃更新"]
    I --> Q
    Q -->|for / if| V["vDOM 展開區塊模板"]
    Q -->|text / attr| J["在動畫影格套用"]
    V --> J
    J --> D["真實 DOM"]
    D --> O["圖片懶載入與 SVG 內嵌"]
```

## Module: 模板解析（htmlParser）

將 `render` 回傳的簡寫字串（`tag#id.class(attr)[children]`）解析為 `DocumentFragment`。QUI 插入這些節點後才掃描綁定區塊。

```mermaid
graph LR
    subgraph htmlParser
        A[簡寫字串] --> B[解析標籤 / id / class]
        B --> C[解析屬性]
        C --> D[遞迴解析子節點]
        D --> E[DocumentFragment]
    end
    E --> F[QUI 掃描綁定]
```

## Module: vDOM

`vDOM` 使用複製的模板節點與資料快照展開指定的結構區塊，再由 QUI 將結果建成真實節點。

```mermaid
graph TB
    A["複製模板並套用迴圈作用域"] --> B[updateChildren]
    B --> C["展開 :for 並解析 :if"]
    C --> D["透過 :path 讀取外部 HTML"]
    D --> E["再次處理 :for 與 :if"]
    E --> F["解析文字插值與 i18n"]
    F --> G["QUI 建立節點並套用綁定"]
```

## Module: QUI 核心

QUI 依頂層資料鍵索引 `for`、`if`、`text`、`attr` 區塊，並以註解錨點標記結構區塊。迴圈以 `:key`（或陣列索引、物件鍵）比對；項目快照相同且模板其他依賴未變時，沿用既有節點。條件區塊替換渲染結果，文字與屬性則就地更新。單一區塊渲染失敗時輸出 `[Internal]`，其餘區塊照常渲染。錯誤與 log 訊息以 `[標示] 目標: 原因` 格式直接透過 `console.*` 輸出。

```mermaid
graph TB
    A["掃描根元素與子節點"] --> B["註冊區塊與依賴"]
    B --> C[updateVdom]
    K["變動鍵或全量渲染"] --> C
    C --> D["比對迴圈識別碼與快照"]
    C --> E["渲染受影響的條件分支"]
    C --> F["解析變動的文字與屬性"]
    D --> J[requestAnimationFrame]
    E --> J
    F --> J
    J --> R["沿用、移動、替換或更新節點"]
```

## Module: 響應式資料

`createReactiveObject` 以遞迴 Proxy 包裝資料，值改變時回報路徑並觸發更新。

```mermaid
graph LR
    subgraph createReactiveObject
        A[get] -->|值為物件| B[遞迴包 Proxy]
        C[set] -->|新舊值不同| D[callback]
    end
    D --> K["記錄頂層資料鍵"] --> E[Lifecycle.update]
```

## Module: 生命週期

在渲染與更新前提供可中止的鉤子，在完成後回報耗時。`Lifecycle` 仍有內部銷毀流程，QUI 未公開呼叫入口。

```mermaid
graph TB
    subgraph Lifecycle
        A[render] --> A1[before_render] --> A2[執行渲染] --> A3[rendered 耗時秒數]
        B[update] --> B0[重設計時器 延遲 0 ms] --> B1[before_update] --> B2[執行更新] --> B3[updated 耗時秒數]
        C[destroy] --> C1[before_destroy] --> C2[執行銷毀] --> C3[destroyed 耗時秒數]
    end
```

## Module: 監聽器

以 IntersectionObserver 延遲處理進入視窗的圖片與 SVG。 QuickUI 不再注入舊版渲染效果或載入遮罩的樣式。

```mermaid
graph TB
    subgraph LazyloadListener
        A[img lazyload] --> B{進入視窗}
        B --> C[check200]
        C -->|成功| D[設定 src]
        C -->|失敗| E[404 預設圖]
    end
    subgraph SVGListener
        F[temp-svg src] --> G{進入視窗}
        G --> H[fetch SVG 文字]
        H -->|成功| I[以 svg 節點取代 保留 id class onclick]
        H -->|失敗| J[內容改為 ☒]
    end
```

## Module: 全域工具

```mermaid
graph LR
    subgraph window
        A[window.QUI] --> A1[QUI 類別]
        B[window.$] --> B1[getElement]
        C[window._] --> C1[createElement]
    end
    B1 --> D[getElementById / querySelector]
    C1 --> E["tag#id.class 解析 / 屬性 / 子節點"]
```

## 資料流

```mermaid
sequenceDiagram
    participant U as 使用者程式
    participant Q as QUI
    participant L as Lifecycle
    participant V as vDOM
    participant D as 真實 DOM
    U->>Q: new QUI(options)
    opt 初始化完成前呼叫 lang()
        U->>Q: lang("xx")
        Q->>Q: 排入語系，語系資料載入後套用
    end
    Q->>L: render
    L->>Q: 匯入模板、索引綁定並渲染所有區塊
    Q->>V: 展開結構區塊模板
    V-->>Q: 展開後的模板樹
    Q->>D: 在 requestAnimationFrame 套用
    U->>Q: app.data.x = y
    Q->>L: 記錄 x 並排程更新
    L->>Q: 選取 x 所對應的區塊
    opt 受影響的結構區塊需要新節點
        Q->>V: 展開受影響的模板
        V-->>Q: 展開後的模板樹
    end
    Q->>D: 在 requestAnimationFrame 套用選定更新
```

## 狀態機

```mermaid
stateDiagram-v2
    [*] --> 初始化: new QUI
    初始化 --> 渲染中: i18n 與資料就緒
    渲染中 --> 閒置: rendered
    渲染中 --> 閒置: before_render 回傳 false
    閒置 --> 等待防抖: 資料變動
    等待防抖 --> 等待防抖: 計時器執行前再次變動
    等待防抖 --> 更新中: 計時結束
    更新中 --> 閒置: updated
    更新中 --> 閒置: before_update 回傳 false
```

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
