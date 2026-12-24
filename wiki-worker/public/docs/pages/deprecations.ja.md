# 非推奨

このページでは、削除された書き方とその代替手段を一覧にします。

## 削除済み

このページのすべての書き方は Removed in v1.0.0 です。これらを処理する最後のバージョンは v0.6.22 です。

### ライフサイクル

処理されるのは snake_case 名を使った `when` オブジェクトだけで、それ以外の書き方のフックはもう発火しません。

| 削除されたもの | 代替手段 |
|---|---|
| `lifecycle: { ... }` オブジェクト | `when: { ... }` |
| オプションのトップレベルに置いたフック（`new QUI({ rendered() {} })` など） | `when` の中に移します |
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

[ライフサイクルフック](/ja/lifecycle) を参照してください。

### ロケール

| 削除されたもの | 代替手段 |
|---|---|
| `i18nLang` オプション | `new QUI(...)` の後に `app.lang("zh")` を呼び出します。デフォルトのロケールはありません |

[i18n](/ja/i18n) を参照してください。

### スタイルバインディング

| 削除されたもの | 代替手段 |
|---|---|
| `:bg-color`、`:bg-image`、`:bg-size` などの `:bg-*`（現在は通常の `bg-color` 属性が設定されます） | `:background-color`、`:background-image`、`:background-size` |
| `:box-sahdow`（以前のつづり誤りの名前） | `:box-shadow` |
| `:borderRadius`、`:backgroundColor` などの camelCase のスタイル名（HTML は属性名を小文字化するため、通常の属性になります） | `:border-radius`、`:background-color` |

標準の kebab-case の CSS プロパティ名には影響しません。[スタイルバインディング](/ja/style-binding) を参照してください。

### レンダリングエフェクト

| 削除されたもの | 代替手段 |
|---|---|
| ルート要素の `effect="fade-in"`、`effect="expand"`、`mask`、`animation="fade-in"` / `animation="expand"` | 独自の CSS。[レンダリングエフェクト](/ja/effects) を参照してください |
| `:lazyload` 用の `:effect="circle"` ローディングスピナー | `<img>` に独自の CSS を適用します |

これらの属性は現在、効果を持たないまま要素に残り、`:animation` は通常のスタイルバインディングとして扱われます。

### インスタンスプロパティ

| 削除されたもの | 代替手段 |
|---|---|
| `isScheduled`、`lazyloadObserver` | なし。読み取ると `undefined` が返ります |
| `body` | `element` |
