# イベントバインディング

このページでは、`@event` を使って DOM イベントを `event` オプションのハンドラーに結び付ける方法を説明します。

## 構文

```demo
<div id="app">
  <button @click="save">Save</button>
  <input type="text" @input="typing" />
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { text: "" },
    event: {
      save: (e) => console.log("saved", app.data.text),
      typing: (e) => {
        app.data.text = e.target.value;
      },
    },
  });
</script>
```

| プレフィックス | 例 | 説明 |
|---|---|---|
| `@` | `@click` | 標準の書き方 |
| `qe-` | `qe-click` | 同等の書き方 |

`@click="save"` は `element.onclick = app.event.save` になり、その後 `@click` 属性は削除されます。

## ルール

| ルール | 説明 |
|---|---|
| イベント名 | 要素に対応する `on*` プロパティを持つネイティブイベント（`click`、`input`、`change`、`submit`、`keyup` など）でなければなりません。カスタムイベントは発火しません |
| ハンドラーの引数 | `Event` のみです。`function` 宣言を使った場合、`this` は要素になります |
| イベントごとに 1 つのハンドラー | プロパティとして代入されるため、1 つの要素はイベントごとに 1 つのハンドラーしか保持しません |
| 名前の解決 | 値はまずデータパスとして検索され、その結果がハンドラー名として使われます。見つからなければ値そのものが名前になります |
| 不明な名前 | `undefined` が代入されます。クリックしても何も起こらず、エラーも発生しません |
| `:@click` | 対応していません。属性は削除され、何もバインドされません |

## ループ内で項目を取得する

ハンドラーは `:for` の項目を受け取らないため、識別子を `data-*` 属性に入れます。

```demo
<ul id="app">
  <li :for="user in users">
    <button :data-id="user.id" @click="remove">Remove {{ user.id }}</button>
  </li>
</ul>

<script>
  const app = new QUI({
    id: "app",
    data: { users: [{ id: 1 }, { id: 2 }] },
    event: {
      remove: (e) => {
        const id = +e.target.dataset.id;
        app.data.users = app.data.users.filter((u) => u.id !== id);
      },
    },
  });
</script>
```

## QuickUI の外でハンドラーを使う

`app.event` は元の関数マップを保持しているため、自分で作成した要素にハンドラーを代入できます。

```javascript
const button = document.createElement("button");
button.onclick = app.event.save;
app.element.append(button);
```
