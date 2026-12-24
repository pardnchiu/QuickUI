# QuickUI - 문서

최종 업데이트: 2026-12-06

> [README](./README.ko.md)로 돌아가기

## 사전 요구 사항

- ES2022, `Proxy`, `IntersectionObserver`, `structuredClone`을 지원하는 최신 브라우저
- Node.js와 npm(소스에서 빌드할 때만 필요)

## 설치

### npm 사용

```bash
npm i @pardnchiu/quickui
```

### CDN 사용

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
```

스크립트를 로드하면 `window`에 `QUI`, `$`, `_` 세 개의 전역이 추가됩니다.

### ESM

```javascript
import { QUI } from "@pardnchiu/quickui";
```

`package.json`의 `module` 필드는 `dist/QuickUI.esm.js`를 가리키며, 이 파일은 `export const QUI = window.QUI`를 내보냅니다.

### 소스에서 빌드

```bash
git clone https://github.com/pardnchiu/QuickUI.git
cd QuickUI
npm install
npm run build:once
```

`build:once`는 `tsc`로 `src/`를 `src/QuickUI.debug.js`로 번들링한 뒤 Terser로 `dist/QuickUI.js`와 `dist/QuickUI.esm.js`를 출력합니다. 소스는 네이티브 API 이름을 그대로 사용하지만 배포용 번들은 여전히 minify되어 있습니다.

## 사용법

### 기본: 보간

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

`app.data`는 깊은 Proxy이며, 어느 깊이에서 값을 할당하든 업데이트가 트리거됩니다.

### 조건부 렌더링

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

### 반복 렌더링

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

배열은 `(value, index)`, 객체는 `(key, value)`를 사용합니다. 배열이나 객체가 아닌 소스는 아무것도 렌더링하지 않습니다. 중첩된 `:for`에서는 내부 항목이 외부 루프의 항목 이름과 인덱스 이름을 읽을 수 있습니다. 이름이 충돌하면 내부 루프가 우선하며, 외부 루프 변수는 루트 데이터보다 우선합니다. 다른 블록에 중첩되지 않은 각 `:for`와 `:if` 블록은 한 쌍의 주석 노드로 구분되므로 컨테이너의 `childNodes` / `firstChild`에 이 노드들이 포함됩니다.

외부 루프에서는 `:for`와 같은 요소에 `:key="item.id"`를 추가하면 ID로 항목을 매칭합니다. 그렇지 않으면 QuickUI는 배열 인덱스나 객체 키를 사용합니다. 스냅숏이 변경되지 않은 매칭 항목은 기존 노드를 유지한 채 이동할 수 있습니다. 루프가 인덱스 인자를 선언하면 그 인덱스도 스냅숏의 일부가 됩니다. 어떤 항목에서 `:key`가 아무것도 가리키지 않으면 QuickUI는 `[Not found]`를 로그로 남기고 원본 `:key` 문자열을 키로 사용합니다.

### 이벤트와 양방향 바인딩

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

`checkbox`와 `radio` 입력은 `name`으로 그룹화되며, 선택된 값은 `,`로 이어 붙인 뒤 다시 기록됩니다. `:model`은 최상위 키에만 바인딩됩니다. `form.name` 같은 중첩 경로는 `[Invalid]`를 로그로 남기고 바인딩되지 않습니다.

### 속성과 스타일 바인딩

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

문자열 값은 JSON으로 가져옵니다. 기본 로케일은 없으며, `lang()`으로 로케일을 선택하기 전까지는 아무것도 번역되지 않습니다. `lang()`은 생성 직후에 호출할 수 있습니다. 초기화 전에 이루어진 호출은 큐에 저장되었다가 사전이 로드된 뒤 적용됩니다. `lang()`은 아무것도 반환하지 않으므로 호출하기 전에 인스턴스를 변수에 보관하십시오(`const app = new QUI({...}).lang("zh")`는 `app`을 undefined로 만듭니다). `lang()`은 정의되지 않은 로케일을 무시합니다. 번역이 없으면(로케일 미선택, 키 누락, 가져오기 실패) 텍스트와 속성에 원본 `i18n.xxx` 문자열이 표시됩니다. 속성은 단일 수준 키만 지원합니다. `:title="i18n.a.b"`는 `[Invalid]`를 로그로 남기고 원본 문자열을 표시합니다.

### 외부 HTML 블록, 이미지 지연 로딩, SVG 인라인화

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

로드에 실패한 이미지는 기본 404 이미지로 대체되고, SVG 가져오기에 실패하면 노드 내용이 `☒`로 바뀝니다. `:path` 가져오기에 실패하면 `[Unavailable]`(연결 실패) 또는 `[Upstream]`(2xx가 아닌 응답)을 로그로 남기고 해당 `<temp>`를 제거합니다. 비어 있거나 빈 값으로 해석되는 `:path`는 건너뜁니다. 로드된 콘텐츠 안의 `<temp :path>` 노드도 확장됩니다.

`<temp :path>`는 조건 블록이나 반복 블록 안에 자식으로 배치하십시오. 같은 `<temp>`에서 `:path`를 `:if`, `:for` 또는 조건 분기 디렉티브와 함께 사용하지 마십시오.

QuickUI는 더 이상 내장 페이드 및 펼침 프리셋(`:effect` / `effect` 및 레거시 `:animation` / `animation`)이나 로딩 마스크(`:mask` / `mask`)를 제공하지 않습니다. 이러한 시각 효과에는 직접 작성한 CSS를 사용하십시오. 지연 로딩은 여전히 독립적으로 사용할 수 있습니다.

### 라이프사이클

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

`before_render` 또는 `before_update`에서 `false`를 반환하면 해당 렌더링 또는 업데이트가 중단됩니다. `rendered`와 `updated`는 경과 시간을 초 단위로 받습니다.

### render 함수에서 DocumentFragment로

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

`id`가 없으면 `render` 출력은 분리된 `<section class="QUIFragment">`에 마운트됩니다. `fragment()`를 호출해 꺼낸 뒤 직접 삽입하십시오. `element`는 데이터 초기화(i18n 가져오기 포함)가 완료된 후에야 할당되므로 `fragment()`는 `rendered` 이후에 호출하십시오. 그보다 먼저 호출하면 `[Conflict]`를 로그로 남기고 빈 `DocumentFragment`를 반환합니다. 축약 문법은 큰따옴표 안의 모든 공백을 제거하며(공백에는 `&#32;` 사용) `:for`, `:if`, `:model`, `<temp :path>`를 표현할 수 없습니다. 속성과 이벤트 바인딩에는 `q-` / `qe-` 접두사를 사용하십시오.

### 전역 유틸리티 `$`와 `_`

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

## API 레퍼런스

### `new QUI(options)`

| 매개변수 | 타입 | 필수 | 설명 |
|-----------|------|----------|-------------|
| `id` | `string` | 조건부 | 바인딩할 요소의 ID. 생략하면 `render`가 필수 |
| `render` | `() => string` | 조건부 | 축약 문자열(`tag#id.class(attr: "value")[ children ]`)을 반환. `id`와 함께 쓰면 해당 요소의 자식을 템플릿으로 대체 |
| `data` | `Record<string, any>` | 아니요 | 반응형 데이터 |
| `event` | `Record<string, Function>` | 아니요 | `@event`에서 이름으로 참조하는 이벤트 핸들러 |
| `i18n` | `Record<string, object \| string>` | 아니요 | 로케일 정의. 문자열은 JSON 파일 URL로 취급 |
| `once` | `boolean` | 아니요 | `true`이면 데이터를 Proxy로 감싸지 않고 한 번만 렌더링 |
| `option.svg` | `boolean` | 아니요 | `temp-svg` 인라인화 활성화. 기본값 `true` |
| `option.lazyload` | `boolean` | 아니요 | 이미지 지연 로딩 활성화. 기본값 `true` |
| `when` | `object` | 아니요 | 라이프사이클 훅 |

### 인스턴스 멤버

| 멤버 | 시그니처 | 설명 |
|--------|-----------|-------------|
| `data` | `Record<string, any>` | 반응형 데이터(`once: true`이면 일반 객체) |
| `event` | `Record<string, Function>` | 이벤트 핸들러 맵 |
| `element` | `Element` | 초기화된 후의 루트 요소 |
| `lang` | `lang(lang: string): void` | 로케일을 선택하거나 전환. 정의되지 않은 로케일은 무시. 초기화 전 호출은 큐에 저장 |
| `fragment` | `fragment(): Promise<DocumentFragment>` | 다시 렌더링한 뒤 주석 앵커를 제외한 루트의 자식 노드를 복사 |

### 라이프사이클 훅(`when`)

| 훅 | 인자 | 설명 |
|------|----------|-------------|
| `before_render` | 없음 | 최초 렌더링 전. `false`를 반환하면 중단 |
| `rendered` | `sec: number` | 최초 렌더링 후 |
| `before_update` | 없음 | 데이터로 트리거된 업데이트 전. `false`를 반환하면 중단 |
| `updated` | `sec: number` | 업데이트 후 |
| `before_destroy` / `destroyed` | 없음 / `sec: number` | 받아들이지만 현재 `QUI`는 파기를 트리거하는 메서드를 노출하지 않음 |

### 템플릿 문법

| 문법 | 설명 | 예시 |
|--------|-------------|---------|
| `{{ key }}` | 중첩 경로를 지원하는 텍스트 보간 | `{{ user.name }}` |
| `{{ i18n.key }}` | 현재 로케일의 번역 | `{{ i18n.title }}` |
| `:for` | 반복 | `item in items`, `(item, index) in items`, `(key, value) in obj` |
| `:key` | 외부 루프 항목의 식별자. HTML 속성으로 출력되지 않음 | `:key="item.id"` |
| `:if` / `:else-if` / `:elif` / `:else` | 조건 분기(인접한 형제 요소여야 함) | `:if="count > 0"` |
| `:model` | 양방향 바인딩(`input` / `select` / `textarea`) | `:model="keyword"` |
| `@event` / `qe-event` | 이벤트 바인딩. 값은 `event` 안의 함수 이름 | `@click="search"` |
| `:html` | `innerHTML` 설정 | `:html="snippet"` |
| `:id` / `:src` / `:alt` / `:href` | 해당 HTML 속성을 기록 | `:href="link"` |
| `:hide` | truthy이면 `display: none` 적용 | `:hide="hidden"` |
| `:<css-property>` | 이름이 `style`에 속하면 인라인 스타일을 기록 | `:background-color="color"` |
| `:<attr>` / `q-<attr>` | 그 밖의 속성은 `setAttribute`로 기록 | `:title="tip"`, `q-title="tip"` |
| `:lazyload` | 이미지가 뷰포트에 들어올 때까지 로딩을 늦춤 | `:lazyload="cover"` |
| `<temp :path>` | 외부 HTML을 가져와 노드를 대체 | `<temp :path="headerPath">` |
| `<temp-svg :src>` | 뷰포트에 들어오면 SVG를 인라인화하고 `id`, `class`, `onclick`을 유지 | `<temp-svg :src="icon">` |

### 조건 연산자

| 연산자 | 설명 |
|----------|-------------|
| (없음) | 불리언 검사 |
| `==` / `===` | 문자열 일치 |
| `!=` / `!==` | 문자열 불일치 |
| `>` / `<` / `>=` / `<=` | 숫자 비교 |

오른쪽 피연산자가 `null`, `true`, `false`, `empty`이면 특수 값으로 취급되어 각각 `null`, truthy, falsy, 비어 있음을 검사합니다. `empty`는 `null`, `undefined`, `""`에 일치하며 `0`과 `false`는 비어 있지 않습니다. 문자열 비교에서 `null`과 `undefined`는 `""`로 비교되므로 `count == 0`은 `0`에 일치합니다.

### 내장 함수

| 함수 | 예시 | 설명 |
|----------|---------|-------------|
| `LENGTH()` | `{{ LENGTH(items) }}` | 배열/문자열 길이 또는 객체 키 개수 |
| `CALC()` | `{{ CALC(price * 1.05) }}` | `변수 연산자 숫자`, `+ - * / %` 지원 |
| `UPPER()` | `{{ UPPER(name) }}` | 대문자 변환 |
| `LOWER()` | `{{ LOWER(name) }}` | 소문자 변환 |
| `DATE()` | `{{ DATE(ts, YYYY-MM-DD HH:mm) }}` | 초 단위 UNIX 타임스탬프를 서식화 |

`DATE` 서식에는 영숫자, `-`, `:`, `,`, 공백만 사용할 수 있습니다. 사용 가능한 토큰: `YYYY`, `YY`, `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`, `h`, `mm`, `m`, `ss`, `s`, `SSS`, `a`, `A`, `dddd`(요일 전체 이름), `ddd`(요일 짧은 이름). `d`와 `dd`는 토큰이 아니며 그대로 출력됩니다. 첫 번째 인자는 최상위 키여야 합니다. `DATE(post.ts, YYYY-MM-DD)` 같은 중첩 경로나 `/` 등 다른 문자가 포함된 서식은 지원되지 않으며, 표현식은 원본 `{{ DATE(...) }}`로 렌더링됩니다.

### 전역 유틸리티

| 함수 | 시그니처 | 설명 |
|----------|-----------|-------------|
| `$` | `$(text: string): HTMLElement \| null` | `#` 접두사는 `getElementById` 사용. `.`, `[`, `]`를 포함한 텍스트는 `querySelector` 사용. 그 외에는 ID를 먼저 시도한 뒤 선택자를 시도 |
| `_` | `_(tag: string, attrs?: object, children?: string \| number \| Array)` | 요소를 생성. `tag`는 `div#id.class` 표기와 `my-card` 같은 하이픈 이름을 지원하며, `temp`는 `DocumentFragment`를 생성 |

`_`에서 `attrs`의 키 `value`, `innerText`, `innerHTML`, `textContent`, `contentEditable`은 프로퍼티로 설정되고, `color`, `backgroundColor`, `width`, `height`, `display`, `float`는 `style`로 들어가며, 나머지는 모두 `setAttribute`를 사용합니다. 문자열이나 숫자 `children`은 `innerHTML`(`img`/`source`이면 `src`)이 되고, 배열 `children`은 문자열, 숫자, 모든 `Node`를 순서대로 추가합니다. 인자가 두 개이면 문자열, 숫자, 배열은 `children`으로, 그 외는 `attrs`로 취급됩니다.

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
