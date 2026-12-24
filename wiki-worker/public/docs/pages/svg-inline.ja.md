# SVG インライン化

このページでは、`<temp-svg>` が外部の SVG ファイルをインラインの `<svg>` 要素に置き換え、CSS でスタイルを適用できるようにする仕組みを説明します。

## 構文

```demo
<div id="app">
  <temp-svg :src="icon" class="icon" @click="close"></temp-svg>
  <temp-svg src="/icons/menu.svg"></temp-svg>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { icon: "/icons/close.svg" },
    event: { close: () => {} },
  });
</script>
```

| 段階 | 動作 |
|---|---|
| レンダリング | `<temp-svg :src>` が `src` を設定し、要素を `IntersectionObserver` に渡します |
| ビューポートに入る | SVG のテキストを取得し、最初の子要素を解析します |
| 置き換え | 新しい `<svg>` が元の要素の `id`、すべてのクラス、`onclick` を引き継いでその位置に挿入され、`<temp-svg>` は削除されます |
| 失敗 | `<temp-svg>` の内容が `☒` になります |

ページ上にすでにあり静的な `src` を持つ `<temp-svg>` 要素も、QUI インスタンスが初期化されるたびに処理されます。そのため、後からページに追加された要素は次のインスタンスで拾われます。

## ルール

| ルール | 説明 |
|---|---|
| 引き継がれるもの | `id`、クラス、`onclick` のみです。他の属性やイベントは引き継がれません |
| ファイルの内容 | レスポンス内の最初の要素だけが使われ、それは `<svg>` でなければなりません。その後に続く兄弟要素は破棄されます |
| クロスオリジン | CORS ヘッダーが必要です |

## 無効化

```javascript
new QUI({ id: "app", option: { svg: false } });
```

無効にすると、このインスタンスはリスナーを作成しません。他のインスタンスもリスナーを作成していない場合、オブザーバーが存在しないためテンプレート内の `<temp-svg :src>` は失敗します。その要素のバインディングは `[Internal]` エラーを出力しますが、ページの残りはレンダリングされます。
