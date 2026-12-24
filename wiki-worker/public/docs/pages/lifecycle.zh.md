# 生命週期鉤子

本頁說明 `when` 選項中各鉤子的觸發時機、參數，以及如何中止渲染。

## 寫法

```demo
<div id="app">
  <p>{{ count }}</p>
  <button @click="add">+1</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { count: 0 },
    event: {
      add: () => app.data.count++,
    },
    when: {
      before_render: () => {},
      rendered: (sec) => console.log("rendered in", sec),
      before_update: () => app.data.count < 10,
      updated: (sec) => console.log("updated in", sec),
    },
  });
</script>
```

## 鉤子一覽

| 鉤子 | 觸發時機 | 參數 | 回傳 `false` |
|---|---|---|---|
| `before_render` | 初始渲染前 | 無 | 取消初始渲染，畫面維持原始模板 |
| `rendered` | 初始渲染套用到 DOM 後 | 耗時秒數 | 無作用 |
| `before_update` | 資料變更、目前任務結束後 | 無 | 取消這一次更新；已記錄的變更併入下一次更新套用 |
| `updated` | 更新套用到 DOM 後 | 耗時秒數 | 無作用 |
| `before_destroy` | 目前版本不會觸發 | 無 | 無 |
| `destroyed` | 目前版本不會觸發 | 無 | 無 |

`before_destroy` 與 `destroyed` 會被接受，但 `QUI` 沒有公開的銷毀方法，因此不會被呼叫。

## 規則

| 規則 | 說明 |
|---|---|
| 取消判斷 | 只有同步回傳 `false` 才會取消；`async` 函式回傳 Promise，無法取消 |
| 合併更新 | 同一個任務內的多次資料寫入只觸發一次 `before_update` / `updated`，並於下一個動畫影格套用 |
| 讀寫資料 | `rendered` 之後 `app.data` 已就緒，見 [響應式資料](/zh/reactive-data) |

## 已移除的寫法

鉤子只從 `when` 以上表的 snake_case 名稱讀取。放在 `lifecycle` 物件、直接放在選項頂層，或使用 camelCase 名稱（`beforeRender`、`beforeUpdate`、`beforeDestroy`）的鉤子已移除，不再觸發，見 [淘汰計畫](/zh/deprecations)。
