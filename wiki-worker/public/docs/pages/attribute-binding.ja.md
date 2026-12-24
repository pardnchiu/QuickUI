# 属性バインディング

このページでは、`:` または `q-` プレフィックスでデータを HTML 属性にバインドする方法と、`:hide` の評価方法を説明します。

## 構文

```demo
<div id="app">
  <a :href="link" :title="label">{{ label }}</a>
  <img :src="avatar" :alt="name" />
  <button q-data-id="userId">Edit</button>
  <a :href="/user/{{ userId }}">Profile</a>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: {
      link: "https://quickui.pardn.io",
      label: "Docs",
      avatar: "https://quickui.pardn.io/favicon.png",
      name: "QuickUI",
      userId: 42,
    },
    when: {
      rendered: () => [...$("app").children].forEach((e) => console.log(e.outerHTML)),
    },
  });
</script>
```

| プレフィックス | 説明 |
|---|---|
| `:` | 標準の書き方です。例：`:href` |
| `q-` | 同等の書き方です。例：`q-href`。属性名に `:` を受け付けないツールチェーンで役立ちます |

属性値はまずデータパスとして検索され、一致しない場合は値そのものが使われます。値に `{{ }}` が含まれる場合は最初の `{{ }}` だけが置換され、前後のテキストは保持されます。元の `:` 属性はその後削除されます。

## 振り分けルール

| 属性 | 書き込み先 |
|---|---|
| `:id`、`:src`、`:alt`、`:href` | `setAttribute`。`<div>` やカスタム要素を含むあらゆる要素に適用されます（`<temp-svg :src>` は [SVG インライン化](/ja/svg-inline) が処理します） |
| `:html` | `innerHTML`。[テキストバインディング](/ja/text-binding) を参照してください |
| `:` プレフィックスで、名前が CSS プロパティに一致するもの（`:width`、`:color` など） | `style` に書き込まれます。[スタイルバインディング](/ja/style-binding) を参照してください |
| `:hide` | 真値のとき `display: none` を設定します |
| `:lazyload` | [画像の遅延読み込み](/ja/lazyload) を参照してください |
| それ以外（`:title`、`:data-id`、`:value` など） | プレフィックスを取り除いて `setAttribute` します |

CSS プロパティに一致する名前は常に `style` に書き込まれます。`<img :width="w">` は `width` 属性ではなく CSS の `width` を設定します。

## `:hide`

```demo
<div id="app">
  <div :hide="isHidden">Content</div>
  <button @click="toggle">Toggle</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { isHidden: false },
    event: {
      toggle: () => {
        app.data.isHidden = !app.data.isHidden;
      },
    },
    when: {
      updated: () => console.log(app.data.isHidden, $("app").children[0].outerHTML),
    },
  });
</script>
```

| 値 | 結果 |
|---|---|
| `true`、0 以外の数値、空でない文字列 | 非表示 |
| `false`、`0`、`"0"`、空文字列 | 表示されます。値は `hide` 属性として書き込まれます（例：`hide="false"`） |
| data に存在しないキー | 属性値そのもの（空でない文字列）が使われるため、要素は非表示になります |

文字列 `"false"` は真値なので、これも要素を非表示にします。真偽値を使ってください。

一度非表示になると、値を偽値に戻しても `display: none` は削除されず、要素は非表示のままです。上のプレビューで Toggle を 2 回押すと再現できます。

## ローカライズされた属性値

値が `i18n.key` の属性は、現在のロケールの翻訳に置き換えられます。例：`placeholder="i18n.search"`。ロケールが選択されていない場合やキーが存在しない場合は、元の文字列 `i18n.search` がそのまま残ります。属性は 1 階層のキーのみに対応しており、ネストしたキーは `[Invalid]` エラーを出力して元の文字列を保持します。[i18n](/ja/i18n) を参照してください。
