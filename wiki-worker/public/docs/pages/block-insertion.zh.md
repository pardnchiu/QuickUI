# 區塊插入

本頁說明如何以 `<temp :path>` 載入外部 HTML 檔並插入模板。

## 寫法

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

`header.html` 的內容會取代 `<temp>` 元素本身；插入的內容一樣可以使用 `{{ }}`、`:for`、`:if` 與其他指令。

## 規則

| 規則 | 說明 |
|---|---|
| 標籤 | 只有 `<temp>` 上的 `:path` 有效 |
| 路徑 | 先當資料鍵查找，找不到時直接當 URL |
| 與指令同一元素 | `:path` 與 `:for`、`:if`、`:else-if`、`:elif`、`:else` 寫在同一元素時，輸出 `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element` 並忽略 `:path`；請把 `<temp :path>` 放進該元素內 |
| 位於 `:for`／`:if` 之外 | 初始化時、處理任何指令之前載入一次；之後資料變動不會重新載入 |
| 位於 `:for`／`:if` 之內 | 該區塊或項目每次渲染時載入，在 `:for`、`:if` 之後執行，載入後對插入內容再跑一次 `:for` 與 `:if`；路徑可以使用迴圈變數；快取交給瀏覽器 HTTP 快取 |
| 巢狀 `:path` | 載入內容中的 `<temp :path>` 一律展開；檔案載入自己會無限循環 |
| 空白路徑 | `:path` 為空，或對應的資料值為空白時略過，`<temp>` 元素保留為空 |
| 執行環境 | 必須透過 HTTP 伺服器；`file://` 下 `fetch` 會失敗 |

## 錯誤情況

| 情況 | 結果 |
|---|---|
| 回應為 404 等非 2xx 狀態 | 輸出 `[Upstream] :path: "/components/header.html" responded HTTP 404` 並移除該 `<temp>` |
| 網路錯誤或 CORS 拒絕 | 輸出 `[Unavailable] :path: "/components/header.html" failed to connect` 並移除該 `<temp>` |

載入失敗只移除該 `<temp>`，元件其餘部分照常渲染。部署時請確認每個 `:path` 都指向存在的檔案。
