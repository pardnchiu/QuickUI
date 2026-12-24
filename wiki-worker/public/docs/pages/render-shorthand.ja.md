# render 省略記法

このページでは、`render` オプションが返す省略記法の文字列形式と、それで表現できるディレクティブ、できないディレクティブを説明します。

## 形式

```text
tag#id.class1.class2(key: "value", key2: "value")[ children ]
```

| 部分 | 説明 |
|---|---|
| `tag` | タグ名。必須です。英字、数字、`-`、`_` を使えるため、`my-card` などのカスタム要素も完全な名前を保持します |
| `#id`、`.class` | 省略可能です。クラスは複数指定できます |
| `( ... )` | 属性。`key: "value"` をカンマまたは空白で区切ります |
| `[ ... ]` | 子要素。ネストした要素またはダブルクォートで囲んだテキストで、複数行にまたがってもかまいません |
| `"text"` | `innerHTML` で解析されるため、HTML エンティティが使えます |

```demo
<div id="app"></div>

<script>
  const app = new QUI({
    id: "app",
    data: { title: "QuickUI", link: "https://quickui.pardn.io" },
    event: { open: () => {} },
    render: () => `
      section.hero[
        h1[ "{{title}}" ]
        a(q-href: "link", qe-click: "open")[ "Docs" ]
      ]
    `,
  });
</script>
```

## 空白

ダブルクォート内の空白は、属性値も含めてすべて削除されます。空白が必要な場合は HTML エンティティを使ってください。

```text
p[ "Hello World" ]
p[ "Hello&#32;World" ]
```

1 行目は HelloWorld、2 行目は Hello World とレンダリングされます。

## 使えるディレクティブ

属性名には英字、数字、`-`、`_` しか使えないため、`:` や `@` で始まるディレクティブは書けません。

| 機能 | 省略記法での書き方 |
|---|---|
| テキストの埋め込み | `"{{title}}"` |
| 属性バインディング | `q-` プレフィックス。例：`q-href`、`q-html`、`q-hide` |
| イベント | `qe-` プレフィックス。例：`qe-click` |
| `:for`、`:if`、`:model`、`<temp :path>` | 対応していません |

ループや条件分岐が必要な場合は、代わりに `id` と HTML テンプレートを使ってください。
