# 画像の遅延読み込み

このページでは、`:lazyload` が画像をビューポートに入ったときにだけ読み込む仕組みと、失敗時に使われる代替画像を説明します。

## 構文

```demo
<div id="app">
  <img :lazyload="photo" width="240" />
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { photo: "/static/image/cover.png" },
  });
</script>
```

| 段階 | 動作 |
|---|---|
| 初回レンダリング | `src` に透明なプレースホルダーが設定されます（`:effect` ではもう変更されません） |
| ビューポートに入る | `IntersectionObserver` が発火し、`HEAD`、続いて `GET` を送信して、`src` に blob URL を設定します |
| その後 | `lazyload` 属性が削除されます。`effect` など他の属性は残ります |
| 以降のレンダリング | まだ読み込み待ちの画像には回転するローディング画像が `src` として設定され、再び監視されます。それ以外の画像（初回レンダリング後に作成された画像、たとえば新しい `:for` 項目を含む）は、遅延読み込みなしで直接 `src` が設定されます |

QuickUI がレンダリングしていなくても、ページ上にすでにあり `lazyload="url"` 属性を持つ `<img>` 要素は、QUI インスタンスが初期化されるたびに監視対象になります。そのため、後からページに追加された画像は次のインスタンスで拾われます。

## 失敗時の処理

| ケース | `src` |
|---|---|
| メッセージが `Load failed` の `TypeError`（Safari の CORS 失敗）または画像の `Event` | 元の URL をそのまま使います |
| その他のエラー（404、および Chrome のようにメッセージが異なるブラウザーでの CORS 失敗を含む） | `https://cdn.jsdelivr.net/gh/pardnchiu/PDRenderKit@latest/static/image/404.svg` |

クロスオリジンの画像では、サーバーが CORS ヘッダーを送信するようにしてください。そうしないと Chrome では 404 の代替画像が表示されます。

## 無効化

```javascript
new QUI({ id: "app", option: { lazyload: false } });
```

無効にすると、このインスタンスはリスナーを作成しません。他のインスタンスもリスナーを作成していない場合、オブザーバーが存在しないためテンプレート内の `:lazyload` は失敗します。その要素のバインディングは `[Internal]` エラーを出力しますが、ページの残りはレンダリングされます。代わりに `:src` を使ってください。
