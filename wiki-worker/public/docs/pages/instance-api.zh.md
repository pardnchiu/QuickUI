# 實例 API

本頁列出 `new QUI()` 回傳的實例上可用的方法與屬性。

## 方法

| 方法 | 簽名 | 說明 |
|---|---|---|
| `lang` | `lang(code: string): void` | 設定語系並更新所有 `i18n.` 綁定；`code` 不在 `i18n` 中時忽略 |
| `fragment` | `fragment(): Promise<DocumentFragment>` | 重新渲染一次，回傳根元素子節點的複本 |

### `lang()`

```javascript
const app = new QUI({
  id: "app",
  i18n: { en: { title: "Hello" }, zh: { title: "你好" } },
});
app.lang("en");
```

| 規則 | 說明 |
|---|---|
| 沒有預設語系 | 呼叫 `lang()` 之前不會選定語系，所有 `i18n.` 鍵都以原字串顯示，例如 `i18n.title` |
| 初始化前呼叫 | 呼叫會先排入，待 i18n 載入完成且 `code` 已定義時套用；在 `new QUI()` 之後立即呼叫或串接成 `new QUI({...}).lang("en")` 都可以 |
| 回傳值 | `undefined`；串接時不會回傳實例，需要實例時先保留參考 |
| `once: true` | 語系值會更新，但不重新渲染 |

### `fragment()`

```demo
<script>
  const card = new QUI({
    render: () => `div.card[ h2[ "{{title}}" ] ]`,
    data: { title: "QuickUI" },
    when: {
      rendered: async () => {
        document.body.append(await card.fragment());
      },
    },
  });
</script>
```

| 規則 | 說明 |
|---|---|
| 渲染 | 重新計算所有綁定區塊一次，但不呼叫 `before_update` / `updated` |
| 文字節點 | 前後空白會被去除 |
| 註解節點 | 略過 `:for`／`:if` 的註解標記 |
| 回傳內容 | 是複本；修改它不影響實例，也不會再收到更新 |
| 呼叫時機 | 在 `rendered` 之後呼叫，確保資料已就緒；初始化前呼叫會輸出 `[Conflict] QUI: not initialized yet, cannot call fragment()` 並回傳空的 `DocumentFragment` |

## 屬性

| 屬性 | 型別 | 說明 |
|---|---|---|
| `data` | `Proxy` | 響應式資料，見 [響應式資料](/zh/reactive-data) |
| `event` | `Record<string, Function>` | `event` 選項的原始物件 |
| `element` | `Element` | 掛載的根元素；無 `id` 時為 `QUIFragment` section |

`data`、`event`、`element` 在 i18n 載入完成後才指派。`isScheduled` 與 `lazyloadObserver` 已移除，讀取會得到 `undefined`，見 [淘汰計畫](/zh/deprecations)。
