# 架構

本頁以單張概覽圖說明 QuickUI 各模組的層級關係與原始碼位置，並說明它與同類函式庫的關係。

## 系統概覽

```mermaid
graph TB
    T["模板：id 指向的元素 / render()"] --> S["載入 :path，掃描 for / if / text / attr 區塊"]
    S --> X["依頂層資料鍵索引區塊"]
    D["data（Proxy）/ lang()"] -->|"set 記錄變動鍵"| L["Lifecycle：排程更新"]
    L --> Q["挑出變動鍵索引到的區塊"]
    X --> Q
    Q -->|"for / if"| V["vDOM：展開區塊模板"]
    Q -->|"text / attr"| R
    V -->|"requestAnimationFrame"| R["實體 DOM"]
    R --> O["Listener：lazyload / temp-svg"]
```

## 分層

| 層 | 原始碼 | 職責 |
|---|---|---|
| 入口 | `src/model`（`QUI.ts`） | 建立實例、載入 i18n、包裝 reactive data、把模板掃描成依頂層資料鍵索引的綁定區塊、套用區塊更新、處理屬性與事件綁定 |
| 虛擬 DOM | `src/model`（`vDOM.ts`） | 展開 `:for`／`:if` 區塊的模板：把元素轉成 `tag`／`props`／`children`／`data`，展開 `:for`、`:if`、`:path`，替換 `{{ }}`；不做差異比對 |
| 生命週期 | `src/model`（`Lifecycle.ts`） | 包住初始渲染與更新的時序，執行 `when` 鉤子，同一個任務內的多次寫入合併為一次更新（去抖動 0） |
| 工具函式 | `src/function` | `createReactiveObject`、`htmlParser`、`createElement`、`getElement`、`calc`、`dateFormat` 等 |
| 監聽器 | `src/listener` | `IntersectionObserver` 驅動的圖片延遲載入與 SVG 內嵌 |
| 共用常數 | `src/*.ts` | 正規表示式、指令名稱、錯誤訊息、lazyload 佔位圖 |

所有檔案由 `tsc` 依 `tsconfig.json` 的 `outFile` 合併為單一腳本 `src/QuickUI.debug.js`，沒有模組匯入；公開名稱透過 `window.QUI`、`window._`、`window.$` 掛到全域。

## 跨切原則

| 原則 | 實作 |
|---|---|
| 零依賴 | 只用瀏覽器原生 API（`Proxy`、`fetch`、`IntersectionObserver`、`requestAnimationFrame`） |
| 模板即 DOM | 模板是頁面上的 HTML，不需要編譯步驟；`:for`／`:if` 以外的元素留在原處，只更新綁定的文字與屬性 |
| 區塊級更新 | 只重新計算引用到變動頂層資料鍵的區塊；`:for`／`:if` 區塊以註解節點標示，並從複製的模板重新展開 |
| 資料快照 | 每次更新以 `JSON.parse(JSON.stringify(data))` 取快照供 `:for`／`:if` 區塊使用，函式、`Date`、`undefined` 不會進入這些區塊 |
| 批次寫入 | 一次更新的所有區塊變更在同一個 `requestAnimationFrame` 內套用 |
| 錯誤隔離 | 單一區塊渲染失敗時輸出 `[Internal] QUI: failed to render <kind> block`，其餘區塊照常渲染 |
| 訊息格式 | 錯誤與 log 為英文 `[標示] 目標: 原因` 格式（例：`[Not found] :key: "id" not found in item, using it as plain text`），直接以 `console.*` 輸出 |

### 與同類函式庫的關係

| 函式庫 | 官方自述定位 | 與 QuickUI 的關係 |
|---|---|---|
| htmx | 以屬性讓 HTML 直接使用 AJAX、CSS Transitions、WebSockets 與 Server Sent Events | 兩者都只需一個 script 標籤、由 HTML 屬性驅動；htmx 換上伺服器回傳的 HTML，QuickUI 則在瀏覽器端依 JavaScript `data` 物件渲染 |
| Vue.js | 漸進式 JavaScript 框架 | QuickUI 的屬性寫法（`:if`、`:for`、`:model`、`@click`）與 Vue 模板相近；QuickUI 沒有元件系統，以頁面本身的 HTML 作為唯一模板 |
| Preact | 3kB 的 React 替代方案，提供元件與虛擬 DOM | Preact 以元件描述介面並比對虛擬 DOM；QuickUI 不做差異比對，而是更新純 HTML 中找到的綁定區塊，`:for` 項目依 `:key` 對應 |
| Alpine.js | 直接在標記中組合行為的精簡框架 | 兩者都把行為寫在標記中、不需建置步驟；QuickUI 只更新依賴變動資料的綁定區塊，並內建執行期 i18n、圖片延遲載入與 SVG 內嵌 |

## 延伸閱讀

- 渲染流程細節：[渲染流程](/zh/rendering-pipeline)
- 資料變更偵測：[響應式資料](/zh/reactive-data)
- 各模組展開圖：[doc/architecture.zh.md](https://github.com/pardnchiu/QuickUI/blob/main/doc/architecture.zh.md)
