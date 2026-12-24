最後更新：2026-12-06

> [!NOTE]
> 此 README 由 [SKILL](https://github.com/agenvoy/skill-readme-generate) 生成。

***

<p align="center">
<strong>A ZERO-DEPENDENCY UI FRAMEWORK THAT RUNS WITHOUT A BUILD STEP</strong>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@pardnchiu/quickui"><img src="https://img.shields.io/npm/v/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="npm"></a>
<a href="https://www.jsdelivr.com/package/npm/@pardnchiu/quickui"><img src="https://img.shields.io/jsdelivr/npm/hm/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="Downloads"></a>
<a href="https://www.npmjs.com/package/@pardnchiu/quickui"><img src="https://img.shields.io/npm/l/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="License"></a>
</p>

<p align="center">
<a href="../README.md">English</a> · <strong>繁體中文</strong> · <a href="./README.ja.md">日本語</a> · <a href="./README.ko.md">한국어</a> · <a href="https://quickui.pardn.io">文件</a>
</p>

***

> JavaScript 前端框架，具備區塊級更新、HTML 模板資料綁定與執行期 i18n

> [!NOTE]
> QuickUI 於 2024 年從 [PDRenderKit](https://github.com/pardnio/RenderJS)（現為 [RenderJS](https://renderjs.pardn.io/zh/)）獨立出來，取其中輕量化前端框架的概念，最初以虛擬 DOM 重寫，v1.0.0 起改為區塊級增量渲染。

## 目錄

- [功能特點](#功能特點)
- [架構](#架構)
- [授權](#授權)
- [Author](#author)

## 功能特點

> `npm i @pardnchiu/quickui` · [完整文件](./doc.zh.md)

- **零相依免建置** — 只用瀏覽器原生 API，一個 script 標籤即可在既有頁面上使用。
- **宣告式 HTML 模板** — 資料插值、迴圈、條件分支、雙向綁定與事件綁定直接寫在 HTML 屬性上，模板即是頁面本身。
- **Proxy 響應式批次更新** — 深層資料變動只重新計算受影響的綁定區塊，並在下一個動畫影格套用變更。
- **執行期 i18n 切換** — 語系可直接給物件或 JSON 檔網址，呼叫一次語系切換即重新渲染文字與屬性。
- **內建圖片懶載入與 SVG 內嵌** — 使用 IntersectionObserver 延遲載入圖片，並在外部 SVG 進入視窗時將它內嵌為可上色的節點。

## 架構

> [完整架構](./architecture.zh.md)

```mermaid
graph TB
    A[HTML 模板 / render 函式] --> B[綁定區塊與依賴索引]
    D[Proxy 響應式資料] --> C[局部更新]
    E[i18n 語系資料] --> D
    B --> C
    G[生命週期] -.-> C
    C -->|requestAnimationFrame| F[真實 DOM]
    F --> H[圖片懶載入 / SVG 內嵌]
```

## 授權

本專案採用 [MIT LICENSE](../LICENSE)。

## Author

Just [open an issue](https://github.com/pardnchiu/QuickUI/issues/new) to share an idea.

<a href="https://github.com/pardnchiu/QuickUI/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pardnchiu/QuickUI&cache_bust=2026-11-29" alt="QuickUI contributors" />
</a>

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
