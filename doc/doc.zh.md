# QuickUI - 技術文件
最後更新：2026-11-29

> 返回 [README](./README.zh.md)

## 前置需求

- 支援 ES2022、`Proxy`、`IntersectionObserver`、`structuredClone` 的現代瀏覽器
- Node.js 與 npm（僅從原始碼建置時需要）

## 安裝

### 透過 npm

```bash
npm i @pardnchiu/quickui
```

### 透過 CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
```

載入後會在 `window` 上掛載 `QUI`、`$`、`_` 三個全域符號。

### ESM

```javascript
import { QUI } from "@pardnchiu/quickui";
```

`package.json` 的 `module` 指向 `dist/QuickUI.esm.js`，該檔案以 `export const QUI = window.QUI` 匯出。

### 從原始碼建置

```bash
git clone https://github.com/pardnchiu/QuickUI.git
cd QuickUI
npm install
npm run build:once
```

`build:once` 先以 `tsc` 將 `src/` 打包為 `src/QuickUI.debug.js`，再以 Terser 輸出 `dist/QuickUI.js` 與 `dist/QuickUI.esm.js`。

原始碼直接使用原生 API 名稱；發佈用的套件仍會以 Terser 壓縮。

## 使用方式

### 基礎：資料插值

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

`app.data` 為深層 Proxy，任何層級的賦值都會觸發更新。

### 條件渲染

```html
<div id="app">
  <p :if="status == active">Active</p>
  <p :else-if="status == pending">Pending</p>
  <p :else>Disabled</p>
  <p :if="count > 0">共 {{ count }} 筆</p>
  <p :if="name == empty">名稱未填</p>
</div>

<script>
  new QUI({
    id: "app",
    data: { status: "active", count: 3, name: "" },
  });
</script>
```

### 迴圈渲染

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
  <p>總數：{{ LENGTH(items) }}</p>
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

陣列使用 `(值, 索引)`，物件使用 `(鍵, 值)`。來源不是陣列或物件時不渲染任何內容。巢狀 `:for` 的內層項目可讀取外層迴圈的項目名與索引名；同名時以內層為準，外層迴圈變數優先於根資料。未巢狀於其他區塊內的 `:for` 與 `:if` 區塊前後各有一個註解節點，因此容器的 `childNodes`／`firstChild` 會包含這些註解。

外層迴圈可在 `:for` 的同一元素上加上 `:key="item.id"`，用項目識別碼比對。未指定時使用陣列索引或物件鍵。以相同識別碼比對時，內容快照相同的項目可以保留並移動原節點；若模板使用迴圈的索引參數，索引也會納入快照。項目找不到 `:key` 的值時會輸出 `[Not found]`，並以 `:key` 原字串作為鍵。

### 事件與雙向綁定

```html
<div id="app">
  <input type="text" :model="keyword" />
  <select :model="sort">
    <option value="asc">asc</option>
    <option value="desc">desc</option>
  </select>
  <button @click="search">搜尋</button>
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

`checkbox`／`radio` 以相同 `name` 分組，勾選值以 `,` 串接後寫回資料。`:model` 只綁定頂層鍵；`form.name` 這類巢狀路徑會輸出 `[Invalid]` 且不綁定。

### 屬性與樣式綁定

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

字串值會以 `fetch` 讀取 JSON。沒有預設語系：未以 `lang()` 選擇語系前不翻譯任何內容。`lang()` 可在建立實例後直接呼叫；初始化完成前的呼叫會先排入，待語系資料載入後套用。`lang()` 不回傳任何值，請先把實例存入變數再呼叫（`const app = new QUI({...}).lang("zh")` 會讓 `app` 為 `undefined`）。`lang()` 傳入未定義的語系時不做任何事。缺少翻譯時（未選擇語系、鍵不存在或讀取失敗），文字與屬性都顯示原始字串 `i18n.xxx`。屬性只支援單層鍵；`:title="i18n.a.b"` 會輸出 `[Invalid]` 並顯示原始字串。

### 外部 HTML 區塊、懶載入與 SVG 內嵌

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

圖片載入失敗時會改用預設 404 圖；SVG 讀取失敗時節點內容改為 `☒`。`:path` 讀取失敗時輸出 `[Unavailable]`（無法連線）或 `[Upstream]`（非 2xx 回應）並移除該 `<temp>`；`:path` 為空白或解析後為空白時略過。載入內容中的 `<temp :path>` 也會展開。

`<temp :path>` 可放在條件或迴圈區塊的子節點內；請勿在同一個 `<temp>` 上同時使用 `:path` 和 `:if`、`:for` 或其條件分支指令。

內建的 `:effect`／`effect`、舊版 `:animation`／`animation` 的淡入與展開預設，以及 `:mask`／`mask` 載入遮罩已移除。若需保留外觀，請改用自己的 CSS；圖片懶載入仍可獨立使用。

### 生命週期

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

`before_render`／`before_update` 鉤子回傳 `false` 會中止該次渲染／更新；`rendered`／`updated` 收到本次耗時（秒）。

### 以 render 函式產生 DocumentFragment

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

未提供 `id` 時，`render` 的結果會掛在一個不在文件中的 `<section class="QUIFragment">`，以 `fragment()` 取出後自行插入。`element` 於資料初始化（含 i18n 讀取）完成後才設定，因此 `fragment()` 須在 `rendered` 之後呼叫；提前呼叫會輸出 `[Conflict]` 並回傳空的 `DocumentFragment`。簡寫語法會移除雙引號內所有空白（需要空格時寫 `&#32;`），且無法表達 `:for`、`:if`、`:model`、`<temp :path>`；屬性與事件綁定改用 `q-`／`qe-` 前綴。

### 全域工具 `$` 與 `_`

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

## API 參考

### `new QUI(options)`

| 參數 | 型別 | 必要 | 說明 |
|------|------|------|------|
| `id` | `string` | 條件性 | 綁定的元素 ID；未提供時須提供 `render` |
| `render` | `() => string` | 條件性 | 回傳簡寫字串（`tag#id.class(attr: "value")[ children ]`）；與 `id` 併用時取代該元素的子節點作為模板 |
| `data` | `Record<string, any>` | 否 | 響應式資料 |
| `event` | `Record<string, Function>` | 否 | 事件處理函式，供 `@event` 以名稱引用 |
| `i18n` | `Record<string, object \| string>` | 否 | 語系定義；字串視為 JSON 檔網址 |
| `once` | `boolean` | 否 | `true` 時資料不包 Proxy，僅渲染一次 |
| `option.svg` | `boolean` | 否 | 啟用 `temp-svg` 內嵌，預設 `true` |
| `option.lazyload` | `boolean` | 否 | 啟用圖片懶載入，預設 `true` |
| `when` | `object` | 否 | 生命週期鉤子 |

### 實例成員

| 成員 | 簽章 | 說明 |
|------|------|------|
| `data` | `Record<string, any>` | 響應式資料（`once: true` 時為一般物件） |
| `event` | `Record<string, Function>` | 事件處理函式表 |
| `element` | `Element` | 初始化後的根元素 |
| `lang` | `lang(lang: string): void` | 選擇或切換語系，語系不存在時忽略；初始化完成前的呼叫會先排入 |
| `fragment` | `fragment(): Promise<DocumentFragment>` | 重新渲染後回傳根元素子節點的複本，不含註解錨點 |

### 生命週期鉤子（`when`）

| 鉤子 | 參數 | 說明 |
|------|------|------|
| `before_render` | 無 | 初次渲染前；回傳 `false` 中止 |
| `rendered` | `sec: number` | 初次渲染完成 |
| `before_update` | 無 | 資料變動觸發更新前；回傳 `false` 中止 |
| `updated` | `sec: number` | 更新完成 |
| `before_destroy` / `destroyed` | 無 / `sec: number` | 可設定，但目前 `QUI` 未公開觸發銷毀的方法 |

### 模板語法

| 語法 | 說明 | 範例 |
|------|------|------|
| `{{ key }}` | 文字插值，支援巢狀路徑 | `{{ user.name }}` |
| `{{ i18n.key }}` | 目前語系的翻譯 | `{{ i18n.title }}` |
| `:for` | 迴圈 | `item in items`、`(item, index) in items`、`(key, value) in obj` |
| `:key` | 外層迴圈的項目識別碼；不輸出為 HTML 屬性 | `:key="item.id"` |
| `:if` / `:else-if` / `:elif` / `:else` | 條件分支（須為相鄰兄弟節點） | `:if="count > 0"` |
| `:model` | 雙向綁定（`input`／`select`／`textarea`） | `:model="keyword"` |
| `@event` / `qe-event` | 事件綁定，值為 `event` 內的函式名 | `@click="search"` |
| `:html` | 設定 `innerHTML` | `:html="snippet"` |
| `:id` / `:src` / `:alt` / `:href` | 寫入對應的 HTML 屬性 | `:href="link"` |
| `:hide` | 值為真時 `display: none` | `:hide="hidden"` |
| `:<css-property>` | 屬性名屬於 `style` 時寫入行內樣式 | `:background-color="color"` |
| `:<attr>` / `q-<attr>` | 其餘屬性以 `setAttribute` 寫入 | `:title="tip"`、`q-title="tip"` |
| `:lazyload` | 圖片進入視窗時才載入 | `:lazyload="cover"` |
| `<temp :path>` | 讀取外部 HTML 並取代該節點 | `<temp :path="headerPath">` |
| `<temp-svg :src>` | 進入視窗時內嵌 SVG，保留 `id`、`class`、`onclick` | `<temp-svg :src="icon">` |

### 條件運算子

| 運算子 | 說明 |
|--------|------|
| （無） | 以布林值判斷 |
| `==` / `===` | 字串相等 |
| `!=` / `!==` | 字串不等 |
| `>` / `<` / `>=` / `<=` | 轉為數值比較 |

右值為 `null`、`true`、`false`、`empty` 時視為特殊值：分別判斷 `null`、真值、假值、空值。`empty` 符合 `null`、`undefined` 與 `""`；`0` 與 `false` 不算空值。字串比較時 `null`、`undefined` 視為 `""`，因此 `count == 0` 可比對到 `0`。

### 內建函式

| 函式 | 範例 | 說明 |
|------|------|------|
| `LENGTH()` | `{{ LENGTH(items) }}` | 陣列／字串長度或物件鍵數 |
| `CALC()` | `{{ CALC(price * 1.05) }}` | `變數 運算子 數字`，支援 `+ - * / %` |
| `UPPER()` | `{{ UPPER(name) }}` | 轉大寫 |
| `LOWER()` | `{{ LOWER(name) }}` | 轉小寫 |
| `DATE()` | `{{ DATE(ts, YYYY-MM-DD HH:mm) }}` | 格式化 UNIX 秒數時間戳 |

`DATE` 格式字元僅接受英數、`-`、`:`、`,` 與空白；可用代碼：`YYYY`、`YY`、`MM`、`M`、`DD`、`D`、`HH`、`H`、`hh`、`h`、`mm`、`m`、`ss`、`s`、`SSS`、`a`、`A`、`dddd`（星期全名）、`ddd`（星期簡稱）。`d`、`dd` 不是代碼，會原樣輸出。第一個參數須為頂層鍵；`DATE(post.ts, YYYY-MM-DD)` 這類巢狀路徑，或含 `/` 等其他字元的格式皆不支援，該運算式會原樣顯示為 `{{ DATE(...) }}`。

### 全域工具

| 函式 | 簽章 | 說明 |
|------|------|------|
| `$` | `$(text: string): HTMLElement \| null` | `#` 開頭走 `getElementById`；含 `.`、`[`、`]` 走 `querySelector`；其餘先 ID 再選擇器 |
| `_` | `_(tag: string, attrs?: object, children?: string \| number \| Array)` | 建立元素；`tag` 支援 `div#id.class` 寫法與 `my-card` 這類含 `-` 的標籤名，`temp` 產生 `DocumentFragment` |

`_` 的 `attrs` 中 `value`、`innerText`、`innerHTML`、`textContent`、`contentEditable` 寫入 property；`color`、`backgroundColor`、`width`、`height`、`display`、`float` 寫入 `style`；其餘以 `setAttribute` 寫入。`children` 為字串／數字時設為 `innerHTML`（`img`／`source` 則設為 `src`），為陣列時依序附加字串、數字與任何 `Node`。只傳兩個參數時，字串／數字／陣列視為 `children`，其餘視為 `attrs`。

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
