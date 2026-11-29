# 樣式綁定

本頁說明如何以 `:[CSS 屬性]` 把資料直接綁到行內樣式。

## 寫法

```demo
<div id="app">
  <button :width="width" :background-color="color">Save</button>
</div>

<script>
  const app = new QUI({ id: "app", data: { width: "120px", color: "#3498db" } });
</script>
```

結果：

```html
<button style="width: 120px; background-color: #3498db;">Save</button>
```

| 規則 | 說明 |
|---|---|
| 名稱 | 使用 kebab-case 的 CSS 屬性名，轉成 camelCase 後須存在於 `element.style` |
| 值 | 資料值或屬性值本身，需自帶單位，例如 `"120px"` |
| 前綴 | 只認 `:`；`q-width` 不會進 `style`，而是設定 `width` 屬性 |
| `:animation` | 與其他屬性相同寫入 `style.animation`，`fade-in`、`expand` 也不例外；內建 [渲染效果](/zh/effects) 已移除 |

## 舊式名稱

| 舊寫法 | 狀態 | 改用 |
|---|---|---|
| `:bg-color`、`:bg-image` 等 `:bg-*` | 已移除；`:bg-color` 現在會設定一般屬性 `bg-color` | `:background-color`、`:background-image` |
| `:box-sahdow` | 已移除 | `:box-shadow` |
| `:borderRadius`、`:backgroundColor` 等 camelCase | 不支援；HTML 會把屬性名轉成小寫，變成 `borderradius` 這類一般屬性 | `:border-radius`、`:background-color` |

詳見 [淘汰計畫](/zh/deprecations)。
