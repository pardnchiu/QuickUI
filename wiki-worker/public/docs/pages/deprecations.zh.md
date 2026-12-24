# 淘汰計畫

本頁列出已移除的寫法與對應的替代寫法。

## 已移除

本頁所有寫法皆移除於 v1.0.0；v0.6.22 是最後仍支援的版本。

### 生命週期

只處理 `when` 物件與 snake_case 名稱；其他寫法的鉤子不再觸發。

| 已移除 | 改用 |
|---|---|
| `lifecycle: { ... }` 物件 | `when: { ... }` |
| 直接寫在選項頂層的鉤子（如 `new QUI({ rendered() {} })`） | 放進 `when` |
| `beforeRender` | `before_render` |
| `beforeUpdate` | `before_update` |
| `beforeDestroy` | `before_destroy` |

```javascript
new QUI({
  id: "app",
  when: {
    before_render: () => {},
  },
});
```

見 [生命週期](/zh/lifecycle)。

### 語系

| 已移除 | 改用 |
|---|---|
| `i18nLang` 選項 | 在 `new QUI(...)` 之後呼叫 `app.lang("zh")`；沒有預設語系 |

見 [i18n](/zh/i18n)。

### 樣式綁定

| 已移除 | 改用 |
|---|---|
| `:bg-color`、`:bg-image`、`:bg-size` 等 `:bg-*`（現在會設定一般屬性 `bg-color`） | `:background-color`、`:background-image`、`:background-size` |
| `:box-sahdow`（拼字錯誤的舊名） | `:box-shadow` |
| `:borderRadius`、`:backgroundColor` 等 camelCase 樣式名稱（HTML 會把屬性名轉成小寫，變成一般屬性） | `:border-radius`、`:background-color` |

kebab-case 的標準 CSS 屬性名稱不受影響，見 [樣式綁定](/zh/style-binding)。

### 渲染效果

| 已移除 | 改用 |
|---|---|
| 根元素的 `effect="fade-in"`、`effect="expand"`、`mask` 與 `animation="fade-in"`／`animation="expand"` | 自己的 CSS，見 [渲染效果](/zh/effects) |
| `:lazyload` 的 `:effect="circle"` 載入圖示 | 對 `<img>` 自行撰寫 CSS |

這些屬性現在留在元素上且無作用，`:animation` 則是一般樣式綁定。

### 實例屬性

| 已移除 | 改用 |
|---|---|
| `isScheduled`、`lazyloadObserver` | 無；讀取會得到 `undefined` |
| `body` | `element` |
