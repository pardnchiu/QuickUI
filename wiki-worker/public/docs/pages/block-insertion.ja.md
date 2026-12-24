# ブロック挿入

このページでは、`<temp :path>` で外部 HTML ファイルをテンプレートに読み込む方法を説明します。

## 構文

```demo
<div id="app">
  <temp :path="/components/header.html"></temp>
  <temp :path="footerUrl"></temp>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { title: "QuickUI", footerUrl: "/components/footer.html" },
  });
</script>
```

`header.html` の内容は `<temp>` 要素そのものと置き換わります。挿入された内容では `{{ }}`、`:for`、`:if` をはじめ、すべてのディレクティブを使えます。

## ルール

| ルール | 説明 |
|---|---|
| タグ | `:path` は `<temp>` でのみ動作します |
| パス | まずデータキーとして検索され、見つからなければ URL として使われます |
| ディレクティブと同じ要素 | 1 つの要素に `:path` と `:for`、`:if`、`:else-if`、`:elif`、`:else` を併記すると `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element` を出力し、`:path` は無視されます。`<temp :path>` はその要素の内側に置いてください |
| `:for` / `:if` の外 | 初期化時、どのディレクティブよりも先に 1 回だけ読み込まれます。後でデータを変更しても再読み込みされません |
| `:for` / `:if` の内側 | そのブロックや項目がレンダリングされるたびに、`:for` と `:if` の後で読み込まれ、挿入された内容に対して `:for` と `:if` が再度実行されます。パスにはループ変数を使えます。キャッシュはブラウザーの HTTP キャッシュに任されます |
| ネストした `:path` | 読み込まれた内容にある `<temp :path>` は常に展開されます。自分自身を読み込むファイルは無限ループになります |
| 空のパス | 空の `:path`、またはデータ値が空のものはスキップされ、`<temp>` 要素は空のまま残ります |
| 実行環境 | HTTP サーバーが必要です。`file://` では `fetch` が失敗します |

## 失敗時の動作

| ケース | 結果 |
|---|---|
| 404 などの 2xx 以外のステータス | `[Upstream] :path: "/components/header.html" responded HTTP 404` を出力し、その `<temp>` を削除します |
| ネットワークエラーまたは CORS による拒否 | `[Unavailable] :path: "/components/header.html" failed to connect` を出力し、その `<temp>` を削除します |

読み込みに失敗しても削除されるのはその `<temp>` だけで、コンポーネントの残りはレンダリングを続けます。デプロイ前に、すべての `:path` が存在するファイルを指していることを確認してください。
