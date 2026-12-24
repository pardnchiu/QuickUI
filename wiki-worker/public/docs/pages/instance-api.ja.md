# インスタンス API

このページでは、`new QUI()` が返すインスタンスで使えるメソッドとプロパティを一覧にします。

## メソッド

| メソッド | シグネチャ | 説明 |
|---|---|---|
| `lang` | `lang(code: string): void` | ロケールを設定し、すべての `i18n.` バインディングを更新します。`code` が `i18n` にない場合は無視されます |
| `fragment` | `fragment(): Promise<DocumentFragment>` | もう一度レンダリングし、ルート要素の子ノードのコピーを返します |

### `lang()`

```javascript
const app = new QUI({
  id: "app",
  i18n: { en: { title: "Hello" }, zh: { title: "你好" } },
});
app.lang("en");
```

| ルール | 説明 |
|---|---|
| デフォルトのロケールなし | `lang()` を呼び出すまではロケールが選択されておらず、すべての `i18n.` キーは元のテキストとして表示されます。例：`i18n.title` |
| 初期化前 | 呼び出しはキューに入り、i18n の読み込みが終わった時点で `code` が定義されていれば適用されます。`new QUI()` の直後に呼び出しても、`new QUI({...}).lang("en")` とチェーンしても動作します |
| 戻り値 | `undefined`。チェーンしてもインスタンスは返らないため、必要なら先に参照を保持してください |
| `once: true` | ロケールの値は変わりますが、再レンダリングは行われません |

### `fragment()`

```demo
<script>
  const card = new QUI({
    render: () => `div.card[ h2[ "{{title}}" ] ]`,
    data: { title: "QuickUI" },
    when: {
      rendered: async () => {
        document.body.append(await card.fragment());
      },
    },
  });
</script>
```

| ルール | 説明 |
|---|---|
| レンダリング | `before_update` / `updated` を呼び出さずに、すべてのバインディングブロックを 1 回再計算します |
| テキストノード | 先頭と末尾の空白が取り除かれます |
| コメントノード | `:for` / `:if` のコメントマーカーはスキップされます |
| 戻り値 | コピーです。変更してもインスタンスには影響せず、以降の更新も反映されません |
| 呼び出すタイミング | data が準備できている `rendered` の後に呼び出します。初期化前に呼び出すと `[Conflict] QUI: not initialized yet, cannot call fragment()` を出力し、空の `DocumentFragment` を返します |

## プロパティ

| プロパティ | 型 | 説明 |
|---|---|---|
| `data` | `Proxy` | リアクティブデータ。[リアクティブデータ](/ja/reactive-data) を参照してください |
| `event` | `Record<string, Function>` | 元の `event` オプションのオブジェクト |
| `element` | `Element` | マウントされたルート要素。`id` がない場合は `QUIFragment` の section |

`data`、`event`、`element` は i18n の読み込みが終わってから代入されます。`isScheduled` と `lazyloadObserver` は削除され、読み取ると `undefined` になります。[非推奨](/ja/deprecations) を参照してください。
