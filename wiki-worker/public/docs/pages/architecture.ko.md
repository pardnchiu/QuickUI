# 아키텍처

이 페이지는 QuickUI의 모듈이 어떻게 계층화되어 있고 각 모듈이 소스의 어디에 있는지를 하나의 개요 다이어그램으로 보여 주며, 유사한 라이브러리와의 관계도 함께 설명합니다.

## 시스템 개요

```mermaid
graph TB
    T["Template: element referenced by id / render()"] --> S["Load :path, scan for / if / text / attr blocks"]
    S --> X["Index blocks by top-level data key"]
    D["data (Proxy) / lang()"] -->|"set records the changed key"| L["Lifecycle: schedule update"]
    L --> Q["Select blocks indexed by changed keys"]
    X --> Q
    Q -->|"for / if"| V["vDOM: expand block template"]
    Q -->|"text / attr"| R
    V -->|"requestAnimationFrame"| R["Real DOM"]
    R --> O["Listeners: lazyload / temp-svg"]
```

## 계층

| 계층 | 소스 | 역할 |
|---|---|---|
| 엔트리 | `src/model`(`QUI.ts`) | 인스턴스를 생성하고, i18n을 불러오고, 반응형 데이터를 감싸고, 템플릿을 스캔해 최상위 데이터 키별로 색인된 바인딩 블록을 만들고, 블록 업데이트를 적용하며, 속성 바인딩과 이벤트 바인딩을 처리합니다 |
| 가상 DOM | `src/model`(`vDOM.ts`) | `:for` / `:if` 블록의 템플릿을 펼칩니다. 요소를 `tag` / `props` / `children` / `data`로 변환하고 `:for`, `:if`, `:path`를 펼친 뒤 `{{ }}`를 치환합니다. diff는 수행하지 않습니다 |
| 라이프사이클 | `src/model`(`Lifecycle.ts`) | 최초 렌더링과 업데이트 시점을 감싸고, `when` 훅을 실행하며, 같은 태스크 안의 쓰기를 한 번의 업데이트로 합칩니다(debounce 0) |
| 유틸리티 | `src/function` | `createReactiveObject`, `htmlParser`, `createElement`, `getElement`, `calc`, `dateFormat` 등 |
| 리스너 | `src/listener` | `IntersectionObserver` 기반 이미지 지연 로딩과 SVG 인라인화 |
| 공용 상수 | `src/*.ts` | 정규 표현식, 디렉티브 이름, 오류 메시지, lazyload 플레이스홀더 이미지 |

`tsc`는 `tsconfig.json`의 `outFile` 설정으로 모든 파일을 하나의 스크립트 `src/QuickUI.debug.js`로 이어 붙입니다. 모듈 import는 없습니다. 공개 이름은 전역 객체에 `window.QUI`, `window._`, `window.$`로 등록됩니다.

## 공통 원칙

| 원칙 | 구현 |
|---|---|
| 의존성 없음 | 브라우저 네이티브 API(`Proxy`, `fetch`, `IntersectionObserver`, `requestAnimationFrame`)만 사용합니다 |
| 템플릿이 곧 DOM | 템플릿은 컴파일 단계가 없는 페이지 위의 일반 HTML입니다. `:for` / `:if` 밖의 요소는 그대로 남고 바인딩된 텍스트와 속성만 바뀝니다 |
| 블록 단위 업데이트 | 변경된 최상위 데이터 키를 참조하는 블록만 다시 계산합니다. `:for` / `:if` 블록은 주석 노드로 표시되며 복제해 둔 템플릿에서 다시 펼쳐집니다 |
| 데이터 스냅샷 | 업데이트마다 `:for` / `:if` 블록용으로 `JSON.parse(JSON.stringify(data))` 스냅샷을 만들기 때문에 함수, `Date` 객체, `undefined`는 블록에 전달되지 않습니다 |
| 일괄 쓰기 | 한 번의 업데이트에서 발생한 모든 블록 변경은 `requestAnimationFrame` 안에서 함께 적용됩니다 |
| 오류 격리 | 렌더링에 실패한 블록은 `[Internal] QUI: failed to render <kind> block`을 출력하고, 나머지 블록은 계속 렌더링됩니다 |
| 메시지 | 오류와 로그는 영어이며 `[label] target: reason` 형식(예: `[Not found] :key: "id" not found in item, using it as plain text`)으로 `console.*`를 통해 바로 출력됩니다 |

### 유사 라이브러리와의 관계

| 라이브러리 | 공식 포지셔닝 | QuickUI와의 관계 |
|---|---|---|
| htmx | 속성을 통해 HTML에서 AJAX, CSS Transitions, WebSockets, Server Sent Events를 사용할 수 있게 함 | 둘 다 script 태그 하나로 불러오고 HTML 속성으로 동작합니다. htmx는 서버가 반환한 HTML로 교체하지만, QuickUI는 JavaScript `data` 객체를 바탕으로 클라이언트에서 렌더링합니다 |
| Vue.js | The Progressive JavaScript Framework | QuickUI의 속성 작성 방식(`:if`, `:for`, `:model`, `@click`)은 Vue 템플릿과 매우 비슷합니다. QuickUI에는 컴포넌트 시스템이 없으며 페이지 자체의 HTML을 유일한 템플릿으로 사용합니다 |
| Preact | 컴포넌트와 가상 DOM을 갖춘 React의 빠른 3kB 대안 | Preact는 UI를 컴포넌트로 기술하고 가상 DOM을 diff합니다. QuickUI는 diff하지 않고 일반 HTML에서 찾은 바인딩 블록을 업데이트하며, `:for` 항목은 `:key`로 대조합니다 |
| Alpine.js | 마크업에 직접 동작을 구성하는 견고하고 최소한의 프레임워크 | 둘 다 마크업에 동작을 작성하며 빌드 단계가 필요 없습니다. QuickUI는 변경된 데이터에 의존하는 바인딩 블록만 업데이트하며 런타임 i18n, 이미지 지연 로딩, SVG 인라인화를 제공합니다 |

## 더 읽어 보기

- 렌더링 흐름 상세: [렌더링 파이프라인](/ko/rendering-pipeline)
- 변경 감지: [반응형 데이터](/ko/reactive-data)
- 모듈별 다이어그램: [doc/architecture.md](https://github.com/pardnchiu/QuickUI/blob/main/doc/architecture.md)
