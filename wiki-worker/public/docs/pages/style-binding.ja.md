# スタイルバインディング

このページでは、`:[CSS property]` でデータをインラインスタイルに直接バインドする方法を説明します。

## 構文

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

| ルール | 説明 |
|---|---|
| 名前 | camelCase 形が `element.style` に存在する kebab-case の CSS プロパティ名 |
| 値 | data の値または属性値そのもので、単位を含みます。例：`"120px"` |
| プレフィックス | `:` のみです。`q-width` は `style` に届かず、代わりに `width` 属性を設定します |
| `:animation` | `fade-in` や `expand` を含め、他のプロパティと同様に `style.animation` に書き込まれます。組み込みの [レンダリングエフェクト](/ja/effects) は削除されています |

## 旧名称

| 旧名称 | 状態 | 代替手段 |
|---|---|---|
| `:bg-color`、`:bg-image` などの `:bg-*` | 削除済み。`:bg-color` は現在、通常の `bg-color` 属性を設定します | `:background-color`、`:background-image` |
| `:box-sahdow` | 削除済み | `:box-shadow` |
| `:borderRadius`、`:backgroundColor` などの camelCase | 非対応。HTML は属性名を小文字化するため、`borderradius` のような通常の属性になります | `:border-radius`、`:background-color` |

[非推奨](/ja/deprecations) を参照してください。
