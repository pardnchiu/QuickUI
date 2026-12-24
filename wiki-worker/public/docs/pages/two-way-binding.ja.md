# 双方向バインディング

このページでは、`:model` がフォームの入力をデータに書き戻す仕組みを説明します。

## 構文

```demo
<div id="app">
  <input type="text" :model="username" />
  <p>Hello, {{ username }}</p>
</div>

<script>
  const app = new QUI({ id: "app", data: { username: "" } });
</script>
```

## 要素ごとの動作

| 要素 | イベント | `app.data[key]` に書き込まれる値 |
|---|---|---|
| テキストの `<input>`、`<textarea>` | `keyup`、`change` | `value`。空の場合は `""` |
| `<select>` | `change` | 選択された option の `value` |
| `<input type="checkbox">`、`<input type="radio">` | `change` | ページ上で同じ `name` と `type` を持つ、チェックされたすべての input の値を `,` で連結したもの |

それ以外の要素に付けた `:model` は無視されます。

## キーのパス

トップレベルのキーにのみ対応しています。`:model="form.name"` のようなネストしたパスは `[Invalid] :model: "form.name" nested paths are not supported, only top-level keys` を出力し、その要素はバインドされません。
