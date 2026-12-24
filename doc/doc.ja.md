# QuickUI - ドキュメント

最終更新：2026-12-06

> [README](./README.ja.md) に戻る

## 前提条件

- ES2022、`Proxy`、`IntersectionObserver`、`structuredClone` をサポートするモダンブラウザー
- Node.js と npm（ソースからビルドする場合のみ必要）

## インストール

### npm 経由

```bash
npm i @pardnchiu/quickui
```

### CDN 経由

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
```

スクリプトを読み込むと、`window` に `QUI`、`$`、`_` の 3 つのグローバルが追加されます。

### ESM

```javascript
import { QUI } from "@pardnchiu/quickui";
```

`package.json` の `module` フィールドは `dist/QuickUI.esm.js` を指しており、このファイルは `export const QUI = window.QUI` をエクスポートします。

### ソースから

```bash
git clone https://github.com/pardnchiu/QuickUI.git
cd QuickUI
npm install
npm run build:once
```

`build:once` は `tsc` で `src/` を `src/QuickUI.debug.js` にバンドルし、その後 Terser で `dist/QuickUI.js` と `dist/QuickUI.esm.js` を出力します。ソースはネイティブ API 名をそのまま使用していますが、配布用バンドルは引き続き minify されています。

## 使い方

### 基本：埋め込み

```html
<div id="app">
  <h1>{{ title }}</h1>
  <p>{{ user.name }}</p>
</div>

<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
<script>
  const app = new QUI({
    id: "app",
    data: {
      title: "Hello QuickUI",
      user: { name: "Pardn" },
    },
  });

  setTimeout(() => {
    app.data.title = "Updated";
  }, 1000);
</script>
```

`app.data` は深い Proxy であり、どの深さへの代入でも更新がトリガーされます。

### 条件付きレンダリング

```html
<div id="app">
  <p :if="status == active">Active</p>
  <p :else-if="status == pending">Pending</p>
  <p :else>Disabled</p>
  <p :if="count > 0">{{ count }} items</p>
  <p :if="name == empty">Name is missing</p>
</div>

<script>
  new QUI({
    id: "app",
    data: { status: "active", count: 3, name: "" },
  });
</script>
```

### ループレンダリング

```html
<div id="app">
  <ul>
    <li :for="item in items">{{ item }}</li>
  </ul>
  <ul>
    <li :for="(item, index) in items">{{ index }}: {{ item }}</li>
  </ul>
  <ul>
    <li :for="(key, value) in profile">{{ key }} = {{ value }}</li>
  </ul>
  <p>Total: {{ LENGTH(items) }}</p>
</div>

<script>
  new QUI({
    id: "app",
    data: {
      items: ["A", "B", "C"],
      profile: { name: "Pardn", role: "Developer" },
    },
  });
</script>
```

配列は `(value, index)`、オブジェクトは `(key, value)` を使います。配列でもオブジェクトでもないソースは何もレンダリングしません。ネストした `:for` では、内側の項目から外側ループの項目名とインデックス名を参照できます。名前が衝突した場合は内側のループが優先され、外側ループの変数はルートデータより優先されます。他のブロックにネストされていない `:for` と `:if` の各ブロックは一対のコメントノードで区切られるため、コンテナーの `childNodes` / `firstChild` にはそれらが含まれます。

外側のループでは、`:for` と同じ要素に `:key="item.id"` を追加すると ID で項目を照合します。指定しない場合、QuickUI は配列のインデックスまたはオブジェクトのキーを使います。スナップショットが変わっていない一致項目は、既存のノードを保持したまま移動できます。ループがインデックス引数を宣言している場合、そのインデックスはスナップショットの一部になります。ある項目で `:key` が何にも解決されない場合、QuickUI は `[Not found]` をログに出力し、生の `:key` 文字列をキーとして使います。

### イベントと双方向バインディング

```html
<div id="app">
  <input type="text" :model="keyword" />
  <select :model="sort">
    <option value="asc">asc</option>
    <option value="desc">desc</option>
  </select>
  <button @click="search">Search</button>
  <p>{{ keyword }} / {{ sort }}</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { keyword: "", sort: "asc" },
    event: {
      search: (e) => {
        if (app.data.keyword.trim() === "") {
          console.warn("keyword is empty");
          return;
        }
        console.log("search", app.data.keyword, app.data.sort);
      },
    },
  });
</script>
```

`checkbox` と `radio` の入力は `name` でグループ化され、チェックされた値は `,` で連結されてから書き戻されます。`:model` はトップレベルのキーにのみバインドします。`form.name` のようなネストしたパスは `[Invalid]` をログに出力し、バインドされません。

### 属性とスタイルのバインディング

```html
<div id="app">
  <a :href="link" :title="tip">{{ UPPER(label) }}</a>
  <div :background-color="color" :hide="hidden">box</div>
  <div :html="snippet"></div>
  <p>{{ CALC(price * 1.05) }}</p>
  <p>{{ DATE(createdAt, YYYY-MM-DD HH:mm) }}</p>
</div>

<script>
  new QUI({
    id: "app",
    data: {
      link: "https://github.com/pardnchiu/QuickUI",
      tip: "repo",
      label: "quickui",
      color: "#3498db",
      hidden: false,
      snippet: "<strong>raw html</strong>",
      price: 100,
      createdAt: 1735660800,
    },
  });
</script>
```

### i18n

```html
<div id="app">
  <h1>{{ i18n.title }}</h1>
  <input :placeholder="i18n.hint" />
  <button @click="toEn">English</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    i18n: {
      zh: { title: "歡迎", hint: "請輸入" },
      en: "/locales/en.json",
    },
    event: {
      toEn: () => app.lang("en"),
    },
  });
  app.lang("zh");
</script>
```

文字列の値は JSON として取得されます。デフォルトのロケールはなく、`lang()` でロケールを選ぶまで何も翻訳されません。`lang()` は構築直後に呼び出せます。初期化前の呼び出しはキューに入れられ、辞書の読み込み後に適用されます。`lang()` は何も返さないため、呼び出す前にインスタンスを変数に保持してください（`const app = new QUI({...}).lang("zh")` では `app` が undefined になります）。`lang()` は定義されていないロケールを無視します。翻訳がない場合（ロケール未選択、キーの欠落、取得の失敗）、テキストと属性には生の `i18n.xxx` 文字列が表示されます。属性は単一階層のキーのみをサポートします。`:title="i18n.a.b"` は `[Invalid]` をログに出力し、生の文字列を表示します。

### 外部 HTML ブロック、画像の遅延読み込み、SVG インライン化

```html
<div id="app">
  <temp :path="headerPath"></temp>
  <img :lazyload="cover" />
  <temp-svg :src="icon" class="icon"></temp-svg>
</div>

<script>
  new QUI({
    id: "app",
    data: {
      headerPath: "/components/header.html",
      cover: "/images/cover.jpg",
      icon: "/images/icon.svg",
    },
    option: { lazyload: true, svg: true },
  });
</script>
```

読み込みに失敗した画像はデフォルトの 404 画像にフォールバックし、SVG の取得に失敗するとノードの内容が `☒` に置き換えられます。`:path` の取得に失敗すると `[Unavailable]`（接続失敗）または `[Upstream]`（2xx 以外のレスポンス）をログに出力し、その `<temp>` を削除します。空白の `:path`、または空白に解決される `:path` はスキップされます。読み込んだコンテンツ内の `<temp :path>` ノードも展開されます。

`<temp :path>` は条件ブロックまたはループブロックの内側に子として配置してください。同じ `<temp>` で `:path` と `:if`、`:for`、または条件分岐ディレクティブを組み合わせないでください。

QuickUI は組み込みのフェードと展開のプリセット（`:effect` / `effect` および旧来の `:animation` / `animation`）やローディングマスク（`:mask` / `mask`）を提供しなくなりました。これらの見た目には独自の CSS を使ってください。遅延読み込みは引き続き単独で利用できます。

### ライフサイクル

```html
<script>
  const app = new QUI({
    id: "app",
    data: { ready: false },
    when: {
      before_render: () => {
        if (!navigator.onLine) {
          console.error("offline, skip render");
          return false;
        }
      },
      rendered: (sec) => console.log("rendered in", sec, "s"),
      before_update: () => console.log("before update"),
      updated: (sec) => console.log("updated in", sec, "s"),
    },
  });
</script>
```

`before_render` または `before_update` から `false` を返すと、そのレンダリングまたは更新が中止されます。`rendered` と `updated` は経過時間を秒単位で受け取ります。

### render 関数から DocumentFragment へ

```javascript
import { QUI } from "@pardnchiu/quickui";

const card = new QUI({
  render: () => `div.card[ h2[ "{{title}}" ] ]`,
  data: { title: "Card" },
  once: true,
  when: {
    rendered: () => {
      card
        .fragment()
        .then((fragment) => document.body.appendChild(fragment))
        .catch((err) => console.error("render failed", err));
    },
  },
});
```

`id` がない場合、`render` の出力は切り離された `<section class="QUIFragment">` にマウントされます。`fragment()` を呼び出して取り出し、自分で挿入してください。`element` はデータの初期化（i18n の取得を含む）が完了してから代入されるため、`fragment()` は `rendered` 以降に呼び出してください。それより前に呼び出すと `[Conflict]` をログに出力し、空の `DocumentFragment` を返します。短縮記法はダブルクォート内の空白をすべて削除し（スペースには `&#32;` を使用）、`:for`、`:if`、`:model`、`<temp :path>` を表現できません。属性とイベントのバインディングには `q-` / `qe-` プレフィックスを使ってください。

### グローバルユーティリティ `$` と `_`

```javascript
const root = $("#app");
if (root == null) {
  throw new Error("#app not found");
}

const list = _("ul.list", [
  _("li.item", "first"),
  _("li.item", { "data-id": "2", color: "red" }, "second"),
]);

root.appendChild(list);
```

## API リファレンス

### `new QUI(options)`

| パラメーター | 型 | 必須 | 説明 |
|-----------|------|----------|-------------|
| `id` | `string` | 条件付き | バインドする要素の ID。省略時は `render` が必須 |
| `render` | `() => string` | 条件付き | 短縮記法の文字列（`tag#id.class(attr: "value")[ children ]`）を返す。`id` と併用すると、その要素の子をテンプレートとして置き換える |
| `data` | `Record<string, any>` | いいえ | リアクティブデータ |
| `event` | `Record<string, Function>` | いいえ | `@event` から名前で参照されるイベントハンドラー |
| `i18n` | `Record<string, object \| string>` | いいえ | ロケール定義。文字列は JSON ファイルの URL として扱われる |
| `once` | `boolean` | いいえ | `true` の場合、データは Proxy でラップされず、1 回だけレンダリングされる |
| `option.svg` | `boolean` | いいえ | `temp-svg` のインライン化を有効にする。デフォルトは `true` |
| `option.lazyload` | `boolean` | いいえ | 画像の遅延読み込みを有効にする。デフォルトは `true` |
| `when` | `object` | いいえ | ライフサイクルフック |

### インスタンスメンバー

| メンバー | シグネチャ | 説明 |
|--------|-----------|-------------|
| `data` | `Record<string, any>` | リアクティブデータ（`once: true` の場合はプレーンなオブジェクト） |
| `event` | `Record<string, Function>` | イベントハンドラーのマップ |
| `element` | `Element` | 初期化後のルート要素 |
| `lang` | `lang(lang: string): void` | ロケールを選択または切り替える。未定義のロケールは無視される。初期化前の呼び出しはキューに入れられる |
| `fragment` | `fragment(): Promise<DocumentFragment>` | 再レンダリングし、コメントアンカーを除いたルートの子ノードをコピーする |

### ライフサイクルフック（`when`）

| フック | 引数 | 説明 |
|------|----------|-------------|
| `before_render` | なし | 初回レンダリングの前。`false` を返すと中止 |
| `rendered` | `sec: number` | 初回レンダリングの後 |
| `before_update` | なし | データによってトリガーされる更新の前。`false` を返すと中止 |
| `updated` | `sec: number` | 更新の後 |
| `before_destroy` / `destroyed` | なし / `sec: number` | 受け付けるが、現在 `QUI` は破棄をトリガーするメソッドを公開していない |

### テンプレート構文

| 構文 | 説明 | 例 |
|--------|-------------|---------|
| `{{ key }}` | ネストしたパスに対応したテキスト埋め込み | `{{ user.name }}` |
| `{{ i18n.key }}` | 現在のロケールの翻訳 | `{{ i18n.title }}` |
| `:for` | ループ | `item in items`、`(item, index) in items`、`(key, value) in obj` |
| `:key` | 外側ループの項目の識別子。HTML 属性としては出力されない | `:key="item.id"` |
| `:if` / `:else-if` / `:elif` / `:else` | 条件分岐（隣接する兄弟要素である必要がある） | `:if="count > 0"` |
| `:model` | 双方向バインディング（`input` / `select` / `textarea`） | `:model="keyword"` |
| `@event` / `qe-event` | イベントバインディング。値は `event` 内の関数名を指す | `@click="search"` |
| `:html` | `innerHTML` を設定する | `:html="snippet"` |
| `:id` / `:src` / `:alt` / `:href` | 対応する HTML 属性を書き込む | `:href="link"` |
| `:hide` | truthy の場合に `display: none` を適用する | `:hide="hidden"` |
| `:<css-property>` | 名前が `style` に属する場合にインラインスタイルを書き込む | `:background-color="color"` |
| `:<attr>` / `q-<attr>` | その他の属性は `setAttribute` で書き込まれる | `:title="tip"`、`q-title="tip"` |
| `:lazyload` | 画像がビューポートに入るまで読み込みを遅らせる | `:lazyload="cover"` |
| `<temp :path>` | 外部 HTML を取得してノードを置き換える | `<temp :path="headerPath">` |
| `<temp-svg :src>` | ビューポートに入ったときに SVG をインライン化し、`id`、`class`、`onclick` を保持する | `<temp-svg :src="icon">` |

### 条件演算子

| 演算子 | 説明 |
|----------|-------------|
| （なし） | 真偽値チェック |
| `==` / `===` | 文字列の等価 |
| `!=` / `!==` | 文字列の不等価 |
| `>` / `<` / `>=` / `<=` | 数値比較 |

右オペランドが `null`、`true`、`false`、`empty` の場合は特殊値として扱われ、それぞれ `null`、truthy、falsy、空であるかをチェックします。`empty` は `null`、`undefined`、`""` に一致し、`0` と `false` は空ではありません。文字列比較では `null` と `undefined` は `""` として比較されるため、`count == 0` は `0` に一致します。

### 組み込み関数

| 関数 | 例 | 説明 |
|----------|---------|-------------|
| `LENGTH()` | `{{ LENGTH(items) }}` | 配列／文字列の長さ、またはオブジェクトのキー数 |
| `CALC()` | `{{ CALC(price * 1.05) }}` | `変数 演算子 数値`。`+ - * / %` をサポート |
| `UPPER()` | `{{ UPPER(name) }}` | 大文字化 |
| `LOWER()` | `{{ LOWER(name) }}` | 小文字化 |
| `DATE()` | `{{ DATE(ts, YYYY-MM-DD HH:mm) }}` | 秒単位の UNIX タイムスタンプを書式化する |

`DATE` の書式には英数字、`-`、`:`、`,`、スペースのみを使用できます。利用可能なトークン：`YYYY`、`YY`、`MM`、`M`、`DD`、`D`、`HH`、`H`、`hh`、`h`、`mm`、`m`、`ss`、`s`、`SSS`、`a`、`A`、`dddd`（曜日の完全名）、`ddd`（曜日の短縮名）。`d` と `dd` はトークンではなく、そのまま出力されます。第 1 引数はトップレベルのキーである必要があります。`DATE(post.ts, YYYY-MM-DD)` のようなネストしたパスや、`/` などの他の文字を含む書式はサポートされず、式は生の `{{ DATE(...) }}` としてレンダリングされます。

### グローバルユーティリティ

| 関数 | シグネチャ | 説明 |
|----------|-----------|-------------|
| `$` | `$(text: string): HTMLElement \| null` | `#` プレフィックスは `getElementById` を使用。`.`、`[`、`]` を含むテキストは `querySelector` を使用。それ以外はまず ID を試し、次にセレクターを試す |
| `_` | `_(tag: string, attrs?: object, children?: string \| number \| Array)` | 要素を作成する。`tag` は `div#id.class` 記法と `my-card` のようなハイフン付きの名前をサポートし、`temp` は `DocumentFragment` を作成する |

`_` では、`attrs` のキー `value`、`innerText`、`innerHTML`、`textContent`、`contentEditable` はプロパティとして設定され、`color`、`backgroundColor`、`width`、`height`、`display`、`float` は `style` に入り、それ以外はすべて `setAttribute` を使います。文字列または数値の `children` は `innerHTML`（`img`/`source` の場合は `src`）になり、配列の `children` は文字列、数値、任意の `Node` を順に追加します。引数が 2 つの場合、文字列、数値、配列は `children` として、それ以外は `attrs` として扱われます。

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
