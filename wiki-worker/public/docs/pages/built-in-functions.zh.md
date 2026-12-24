# 內建函式

本頁列出可在 `{{ }}` 中使用的五個函式與各自的限制。

## 函式一覽

| 函式 | 語法 | 結果 |
|---|---|---|
| `LENGTH()` | `{{ LENGTH(items) }}` | 陣列或字串的長度；物件回傳 key 數量 |
| `CALC()` | `{{ CALC(price * 1.05) }}` | 資料值與數字常數運算 |
| `UPPER()` | `{{ UPPER(name) }}` | 轉大寫 |
| `LOWER()` | `{{ LOWER(name) }}` | 轉小寫 |
| `DATE()` | `{{ DATE(timestamp, YYYY-MM-DD HH:mm) }}` | 格式化 UNIX 時間戳（秒） |

函式名稱必須大寫，且一次只能包一層，不能巢狀。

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

支援的運算子：`+`、`-`、`*`、`/`。

## `UPPER()` / `LOWER()`

值必須是字串；值為 `null` 或不存在時會丟出 `TypeError`，見[錯誤處理](#錯誤處理)。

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

| 代碼 | 輸出 |
|---|---|
| `YYYY` / `YY` | 四位／兩位年份 |
| `MM` / `M` | 補零／不補零月份 |
| `DD` / `D` | 補零／不補零日期 |
| `HH` / `H` | 24 小時制 |
| `hh` / `h` | 12 小時制 |
| `mm` / `m`、`ss` / `s` | 分、秒 |
| `SSS` | 毫秒 |
| `A` / `a` | `AM`／`PM`、`am`／`pm` |
| `dddd` | 星期全名；瀏覽器語言含 `zh` 時為「星期一」，否則為英文全名（Monday） |
| `ddd` | 星期縮寫；瀏覽器語言含 `zh` 時為「星期一」，否則為英文縮寫（Mon） |

| 不支援的寫法 | 結果 |
|---|---|
| `d` / `dd` | 不是代碼，原樣輸出 |
| 第一個參數為巢狀路徑，例如 `DATE(post.ts, YYYY-MM-DD)` 或 `:for` 項目欄位 `DATE(item.ts, YYYY-MM-DD)` | 不會被辨識為 `DATE()`，`{{ DATE(...) }}` 原樣保留；請改用頂層鍵，或本身就是時間戳的迴圈變數 |
| 格式字串含英數、空白、`-`、`:`、`,` 以外的字元，例如 `/` 或 `.` | 不會被辨識為 `DATE()`，`{{ DATE(...) }}` 原樣保留 |
| 未提供格式，`DATE(now)` | 丟出例外，見[錯誤處理](#錯誤處理) |

## 錯誤處理

運算式在渲染時丟出例外，console 會輸出 `[Internal] QUI: failed to render text block`（或 `for`、`if`、`attr` block）並附上錯誤。只有該區塊停止更新、保留上一次的內容：首次渲染時文字區塊顯示原始的 `{{ }}`，`:for`／`:if` 區塊不顯示任何內容。其餘區塊照常渲染。
