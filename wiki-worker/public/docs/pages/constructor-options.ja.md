# コンストラクタオプション

このページでは、`new QUI(options)` が受け付けるすべてのオプションについて、型、デフォルト値、オプション同士の相互作用を一覧にします。

## 型

```typescript
new QUI(options: {
  id?: string;
  render?: () => string;
  data?: Record<string, any>;
  event?: Record<string, Function>;
  i18n?: Record<string, string | object>;
  once?: boolean;
  option?: { svg?: boolean; lazyload?: boolean };
  when?: {
    before_render?: () => boolean | void;
    rendered?: (sec: number) => void;
    before_update?: () => boolean | void;
    updated?: (sec: number) => void;
    before_destroy?: () => boolean | void;
    destroyed?: (sec: number) => void;
  };
})
```

## オプション

| オプション | 型 | デフォルト | 説明 |
|---|---|---|---|
| `id` | `string` | なし | テンプレート兼マウント先として使う要素の ID |
| `render` | `() => string` | なし | [render 省略記法](/ja/render-shorthand) の文字列を返します |
| `data` | `object` | `{}` | リアクティブデータ。[リアクティブデータ](/ja/reactive-data) を参照してください |
| `event` | `object` | `{}` | イベントハンドラー。[イベントバインディング](/ja/event-binding) を参照してください |
| `i18n` | `object` | なし | ロケールのオブジェクトまたは JSON の URL。[i18n](/ja/i18n) を参照してください |
| `once` | `boolean` | `false` | `true` のとき、data は Proxy でラップされず、1 回だけレンダリングされます |
| `option.svg` | `boolean` | `true` | [SVG インライン化](/ja/svg-inline) を有効にします |
| `option.lazyload` | `boolean` | `true` | [画像の遅延読み込み](/ja/lazyload) を有効にします |
| `when` | `object` | なし | [ライフサイクルフック](/ja/lifecycle) |

`i18nLang` オプションは削除されており、指定しても無視されます。デフォルトのロケールはありません。[`lang()`](/ja/instance-api) でロケールを選択してください。`new QUI()` の直後に呼び出せます。

## `id` と `render` の組み合わせ

| `id` | `render` | 結果 |
|---|---|---|
| 指定あり | 指定なし | 要素の内容がテンプレートになり、その要素がその場で更新されます |
| 指定あり | 指定あり | `render()` の出力が要素の内容を置き換え、テンプレートになります |
| 指定なし | 指定あり | 切り離された `<section class="QUIFragment">` が作成されます。結果は [`fragment()`](/ja/instance-api) で取得します |
| 指定なし | 指定なし | `[Invalid] id: not provided` を出力し、インスタンスはレンダリングされません |
| 存在しない要素を指す | 任意 | `[Not found] element: does not exist` を出力し、インスタンスはレンダリングされません |

## 相互作用

| 組み合わせ | 結果 |
|---|---|
| `once: true` + `app.lang()` | ロケールの値は変わりますが、再レンダリングは行われません |
| `option.lazyload: false` + テンプレート内の `:lazyload` | そのブロックは `[Internal] QUI: failed to render <kind> block` を出力し、他のブロックはレンダリングされます |
| `option.svg: false` + テンプレート内の `<temp-svg :src>` | そのブロックは `[Internal] QUI: failed to render <kind> block` を出力し、他のブロックはレンダリングされます |
| `when` なし | フックは実行されません。`lifecycle` オブジェクト、トップレベルのフック、camelCase の名前はもう読み取られません（[非推奨](/ja/deprecations) を参照） |
