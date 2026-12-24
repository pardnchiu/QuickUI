# ライフサイクルフック

このページでは、`when` オプションの各フックがいつ発火し、何を受け取るか、そしてレンダリングを取り消す方法を説明します。

## 構文

```demo
<div id="app">
  <p>{{ count }}</p>
  <button @click="add">+1</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { count: 0 },
    event: {
      add: () => app.data.count++,
    },
    when: {
      before_render: () => {},
      rendered: (sec) => console.log("rendered in", sec),
      before_update: () => app.data.count < 10,
      updated: (sec) => console.log("updated in", sec),
    },
  });
</script>
```

## フック一覧

| フック | 発火タイミング | 引数 | `false` を返したとき |
|---|---|---|---|
| `before_render` | 初回レンダリングの前 | なし | 初回レンダリングを取り消します。元のテンプレートが画面に残ります |
| `rendered` | 初回レンダリングが DOM に反映された後 | 所要時間（秒） | 効果なし |
| `before_update` | データ変更後、現在のタスクが終わった時点 | なし | 今回の更新を取り消します。記録された変更は次の更新で適用されます |
| `updated` | 更新が DOM に反映された後 | 所要時間（秒） | 効果なし |
| `before_destroy` | 現在のバージョンでは発火しません | なし | なし |
| `destroyed` | 現在のバージョンでは発火しません | なし | なし |

`before_destroy` と `destroyed` は受け付けられますが、`QUI` には公開された破棄メソッドがないため、呼び出されることはありません。

## ルール

| ルール | 説明 |
|---|---|
| 取り消し | 同期的に返した `false` だけが取り消します。`async` 関数は Promise を返すため取り消せません |
| 更新のバッチ化 | 同じタスク内で行った複数の書き込みは `before_update` / `updated` を 1 回だけ発生させます。更新は次のアニメーションフレームで適用されます |
| データの読み取り | `app.data` は `rendered` 以降で利用できます。[リアクティブデータ](/ja/reactive-data) を参照してください |

## 削除された書き方

フックは上記の snake_case 名で `when` からのみ読み取られます。`lifecycle` オブジェクト内、オプションのトップレベル、または camelCase 名（`beforeRender`、`beforeUpdate`、`beforeDestroy`）で書いたフックは削除されており、もう発火しません。[非推奨](/ja/deprecations) を参照してください。
