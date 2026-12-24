# ループレンダリング

このページでは、`:for` が配列やオブジェクトをどのように展開するか、ループ内でどの変数を参照できるかを説明します。

## 配列

```demo
<ul id="app">
  <li :for="item in items">{{ item }}</li>
  <li :for="(item, index) in items">{{ index }}. {{ item }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { items: ["A", "B", "C"] } });
</script>
```

| 構文 | 変数 |
|---|---|
| `item in list` | `item` は要素です |
| `(item, index) in list` | 0 始まりの `index` が加わります |

## オブジェクト

```demo
<ul id="app">
  <li :for="(key, value) in user">{{ key }}: {{ value }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { user: { name: "Pardn", role: "Developer" } } });
</script>
```

1 つ目の変数がキー、2 つ目が値です。変数が 1 つだけの場合はキーのみを取得します。

## ソースの型

| ソースの値 | 結果 |
|---|---|
| 配列 | 要素ごとに 1 つ複製されます |
| オブジェクト | キーごとに 1 つ複製されます |
| 文字列、`null`、存在しない値、その他の値 | 何もレンダリングされません。別の `:for` や `:if` の内側にネストした `:for` も同様です |

`:for` と同じ要素に置いた `:path` は `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element` を出力し、`:path` は無視されます。`<temp :path>` はループする要素の内側に置いてください。[ブロック挿入](/ja/block-insertion) を参照してください。

## スコープ

| 参照できるもの | 説明 |
|---|---|
| ループ変数 | `item`、`index`（または `key`、`value`） |
| ソースのコレクション | ルートの data から同じ名前で読み取ります。例：`items` |
| ルートの data | ループのスコープに一致するものがない場合、`app.data` から検索されます |
| 外側のループ変数 | ネストしたループの内側では外側の項目とインデックスを読み取れます。名前が衝突した場合は内側の変数が優先され、外側の変数はルートの data より優先されます |

```demo
<div id="app">
  <div :for="(group, g) in groups">
    <h3>{{ group.name }}</h3>
    <p :for="(member, m) in group.members">{{ g }}-{{ m }} {{ group.name }}: {{ member }}</p>
  </div>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: {
      groups: [
        { name: "Frontend", members: ["Pardn", "Chiu"] },
        { name: "Backend", members: ["Ching-Wei"] },
      ],
    },
  });
</script>
```

内側のソースパス `group.members` も、内側の要素にある `{{ group.name }}` / `{{ g }}` も、外側のループ変数を使っています。

## 項目キー `:key`

`:key` は各項目に識別子を与えます。更新時、キーと内容が変わっていない項目は既存の DOM ノードを保持し、新しい項目や変更された項目だけが再レンダリングされます。

```demo
<ul id="app">
  <li :for="user in users" :key="user.id">{{ user.name }}</li>
</ul>

<script>
  let first = null;
  const app = new QUI({
    id: "app",
    data: { users: [{ id: 1, name: "Pardn" }, { id: 2, name: "Chiu" }] },
    when: {
      rendered: () => {
        first = document.querySelector("#app li");
        app.data.users = [{ id: 0, name: "New" }, ...app.data.users];
      },
      updated: () => {
        console.log("reused:", document.querySelectorAll("#app li")[1] === first);
      },
    },
  });
</script>
```

| ルール | 説明 |
|---|---|
| 値 | ループ変数から読み取るパスです。例：`user.id`。ルートの data は参照されません |
| `:key` なし | インデックスがキーになるため、項目を挿入または削除すると、それ以降のすべての項目が再レンダリングされます |
| 値が存在しない | `[Not found] :key: "user.id" not found in item, using it as plain text` を出力し、元の式をキーとして使います |
| 重複したキー | 出現順で区別されます。何も報告されません |
| 出力 | `:key` は属性として要素に書き込まれません |
| インデックス変数 | `(item, index)` の場合、インデックスが変わった項目は再レンダリングされます |
| その他の data | 項目のテンプレートがソース以外のルートの data（`{{ title }}` など）を読み取る場合、その data を変更するとすべての項目が再レンダリングされます |
| ネストしたループ | `:key` を使うのは最も外側の `:for` だけです。別の `:for` や `:if` の内側にある `:for` は親と一緒に再レンダリングされます |

## レンダリング結果

トップレベルの各 `:for` は `<!--:for-->` と `<!--/:for-->` の 2 つのコメントノードの間にレンダリングされるため、親要素の `childNodes` や `firstChild` もこれらのコメントを返します。`fragment()` はコメントをスキップします。
