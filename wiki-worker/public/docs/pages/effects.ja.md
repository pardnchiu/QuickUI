# レンダリングエフェクト

このページでは、組み込みのレンダリングエフェクトが削除されたことを記録し、独自の CSS で同じ結果を得る方法を示します。

## 削除済み

Removed in v1.0.0。組み込みエフェクトを備えた最後のバージョンは v0.6.22 です。QuickUI はページに `<style>` を一切挿入しなくなり、レンダリングエフェクトも処理しません。以下は効果を持ちません。

| 削除されたもの | 現在の動作 |
|---|---|
| ルート要素の `effect="fade-in"` / `effect="expand"` | 属性は要素に残ります。`show` クラスは追加されず、`min-height` も設定されません |
| ルート要素の `mask` ローディングマスク | 属性は要素に残ります。オーバーレイは描画されません |
| ルート要素の `animation="fade-in"` / `animation="expand"` | 無視され、属性は要素に残ります |
| `:animation="fade-in"` / `:animation="expand"` | 通常の [スタイルバインディング](/ja/style-binding) として扱われ、`style.animation` に書き込まれます |
| `<img :lazyload>` の `:effect="circle"` | ローディングスピナーを選択しなくなりました。[画像の遅延読み込み](/ja/lazyload) を参照してください |

削除された書き方の一覧は [非推奨](/ja/deprecations) を参照してください。

## 独自の CSS を使う

トランジションはスタイルシートに書き、`rendered` フックでクラスを追加します。

```demo
<style>
  #app { opacity: 0; transition: opacity 0.3s; }
  #app.ready { opacity: 1; }
</style>

<div id="app">
  <p>{{ message }}</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { message: "Hello QuickUI" },
    when: {
      rendered: () => $("app").classList.add("ready"),
    },
  });
</script>
```

展開やスケルトンのエフェクトも同じ方法で実現できます。初期状態を CSS で指定し、`when.rendered` で切り替えてください。[ライフサイクルフック](/ja/lifecycle) を参照してください。
