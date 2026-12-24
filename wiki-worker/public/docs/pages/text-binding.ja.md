# テキストバインディング

このページでは、`{{ }}` でデータをテキストに書き込む方法と、`:html` で HTML を挿入する方法を説明します。

## `{{ value }}`

```demo
<div id="app">
  <h1>{{ title }}</h1>
  <p>{{ user.name }} · {{ LENGTH(items) }} items</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { title: "QuickUI", user: { name: "Pardn" }, items: [1, 2, 3] },
  });
</script>
```

| ルール | 説明 |
|---|---|
| 使える文字 | 英字、数字、アンダースコア、`.`。[組み込み関数](/ja/built-in-functions) で囲むこともできます |
| 空白 | `{{title}}` と `{{ title }}` のどちらも動作します |
| 値が存在しない | `{{ title }}` が書いたままページに残ります |
| ローカライズ | `{{ i18n.key }}` は現在のロケールを読み取ります。ロケールが選択されていない場合やキーが存在しない場合は、元の文字列 `i18n.key` が表示されます。[i18n](/ja/i18n) を参照してください |
| 位置 | 置換されるのはテキストノード内だけです。通常の属性内の `{{ }}` はそのままなので、属性には [属性バインディング](/ja/attribute-binding) を使ってください |

## `:html`

```demo
<div id="app">
  <section :html="content"></section>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { content: "<b>bold</b> text" },
  });
</script>
```

`:html` は値を `innerHTML` に書き込みます。data の値が空文字列なら内容は空になり、一致する data がない場合は属性値そのものが書き込まれます。内容はサニタイズされないため、エスケープしていないユーザー入力は絶対に渡さないでください。渡すとページが XSS にさらされます。
