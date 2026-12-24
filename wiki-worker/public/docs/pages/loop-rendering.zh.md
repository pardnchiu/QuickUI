# 迴圈渲染

本頁說明 `:for` 如何展開陣列與物件，以及迴圈內可以存取哪些變數。

## 陣列

```demo
<ul id="app">
  <li :for="item in items">{{ item }}</li>
  <li :for="(item, index) in items">{{ index }}. {{ item }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { items: ["A", "B", "C"] } });
</script>
```

| 寫法 | 變數 |
|---|---|
| `item in list` | `item` 為項目 |
| `(item, index) in list` | 另有從 `0` 開始的 `index` |

## 物件

```demo
<ul id="app">
  <li :for="(key, value) in user">{{ key }}: {{ value }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { user: { name: "Pardn", role: "Developer" } } });
</script>
```

第一個變數是 key、第二個是 value；只寫一個變數時只取得 key。

## 來源型別

| 來源的值 | 結果 |
|---|---|
| 陣列 | 每個元素一份 |
| 物件 | 每個 key 一份 |
| 字串、`null`、不存在或其他值 | 不渲染任何內容；巢狀在其他 `:for` 或 `:if` 內的 `:for` 也一樣 |

`:path` 與 `:for` 寫在同一元素時，輸出 `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element` 並忽略 `:path`；請把 `<temp :path>` 放進迴圈元素內，見 [區塊插入](/zh/block-insertion)。

## 作用域

| 可存取 | 說明 |
|---|---|
| 迴圈變數 | `item`、`index`（或 `key`、`value`） |
| 來源集合 | 從根資料以同名取得，例如 `items` |
| 根資料 | 迴圈作用域找不到時回到 `app.data` 查找 |
| 外層迴圈變數 | 巢狀迴圈的內層可以讀取外層的項目與索引；同名時以內層為準，外層變數優先於根資料 |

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

內層的來源路徑 `group.members` 與內層元素中的 `{{ group.name }}`、`{{ g }}` 都使用外層迴圈變數。

## 項目鍵 `:key`

`:key` 為每個項目指定識別值。更新時，鍵與內容都沒變的項目沿用既有 DOM 節點，只有新增或內容變動的項目重新渲染。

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

| 規則 | 說明 |
|---|---|
| 值 | 從迴圈變數讀取的路徑，例如 `user.id`；不會查找根資料 |
| 未寫 `:key` | 以索引為鍵，插入或刪除項目時其後的項目全部重新渲染 |
| 找不到值 | 輸出 `[Not found] :key: "user.id" not found in item, using it as plain text`，並以原字串當鍵 |
| 重複的鍵 | 依出現順序區分，不報錯 |
| 輸出 | `:key` 不會寫成元素屬性 |
| 索引變數 | 寫成 `(item, index)` 時，索引改變的項目會重新渲染 |
| 其他資料 | 項目模板讀取來源以外的根資料（例如 `{{ title }}`）時，該資料變動會讓所有項目重新渲染 |
| 巢狀迴圈 | 只有最外層的 `:for` 使用 `:key`；位在其他 `:for` 或 `:if` 內的 `:for` 隨父層一起重新渲染 |

## 渲染結果

每個最外層的 `:for` 渲染在 `<!--:for-->` 與 `<!--/:for-->` 兩個註解節點之間，讀取父元素的 `childNodes`、`firstChild` 會一併取得這些註解；`fragment()` 會略過註解。
