# 条件付きレンダリング

このページでは、`:if`、`:else-if`、`:else` の書き方、使える比較演算子、条件の評価方法を説明します。

## 基本的な使い方

```demo
<div id="app">
  <p :if="status == active">Active</p>
  <p :else-if="status == pending">Pending</p>
  <p :else>Disabled</p>
</div>

<script>
  const app = new QUI({ id: "app", data: { status: "active" } });
</script>
```

| ディレクティブ | 説明 |
|---|---|
| `:if` | 条件グループを開始します |
| `:else-if` / `:elif` | 同じ階層の直前の条件要素のすぐ後に置く必要があります |
| `:else` | それより前の条件がどれも成立しないときに表示されます |

条件が成立した最初の要素だけが残ります。どれも成立せず `:else` もない場合は、グループ全体が削除されます。前に `:if` がない `:else-if` や `:else` は通常の要素として扱われ、常に表示されます。

## 比較演算子

| 演算子 | 比較内容 | 例 |
|---|---|---|
| なし | 値の真偽 | `:if="isLogin"` |
| `==` / `===` | 文字列に変換したうえで等しい | `:if="status == active"` |
| `!=` / `!==` | 文字列に変換したうえで等しくない | `:if="status != disabled"` |
| `>` / `<` | 数値比較 | `:if="count > 0"` |
| `>=` / `<=` | 数値比較 | `:if="count <= 100"` |

## 特殊な比較値

| 値 | `==` が成立する条件 | `!=` が成立する条件 |
|---|---|---|
| `null` | 値が `null` または存在しない | 値が存在する |
| `true` | 値が真値 | 値が偽値 |
| `false` | 値が偽値 | 値が真値 |
| `empty` | 値が空文字列、`null`、または存在しない | 値が空でない |

## 評価ルール

| ルール | 説明 |
|---|---|
| 右辺 | 常にリテラルとして扱われ、data からは検索されません。`count > max` は `"max"` と比較され、これは `0` になります |
| 否定 | `!flag` には対応していません。`flag == false` と書いてください |
| 複合条件 | `&&` と `||` には対応していません。要素を入れ子にするか、data で真偽値を事前に計算してください |
| `:for` との併用 | まず `:for` が展開され、その後に各項目が個別に `:if` を評価するため、項目変数を使えます |
| `0` と `false` | 空とは見なされません。`0` は `"0"` として比較されるため、`:if="index == 0"` は最初の項目で成立し、`0` に対して `== empty` は成立しません |
| `:path` との併用 | `:if`、`:else-if`、`:elif`、`:else` と同じ要素に置いた `:path` は `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element` を出力して無視されます。`<temp :path>` は内側に置いてください。[ブロック挿入](/ja/block-insertion) を参照してください |

```demo
<ul id="app">
  <li :for="user in users" :if="user.active == true">{{ user.name }}</li>
</ul>

<script>
  const app = new QUI({
    id: "app",
    data: {
      users: [
        { name: "Pardn", active: true },
        { name: "Chiu", active: false },
      ],
    },
  });
</script>
```

## レンダリング結果

トップレベルの各条件グループは `<!--:if-->` と `<!--/:if-->` の 2 つのコメントノードの間にレンダリングされるため、親要素の `childNodes` や `firstChild` もこれらのコメントを返します。`fragment()` はコメントをスキップします。
