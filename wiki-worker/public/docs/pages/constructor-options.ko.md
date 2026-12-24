# 생성자 옵션

이 페이지는 `new QUI(options)`가 받는 모든 옵션의 타입, 기본값, 옵션 간 상호작용을 정리합니다.

## 타입

```typescript
new QUI(options: {
  id?: string;
  render?: () => string;
  data?: Record<string, any>;
  event?: Record<string, Function>;
  i18n?: Record<string, string | object>;
  once?: boolean;
  option?: { svg?: boolean; lazyload?: boolean };
  when?: {
    before_render?: () => boolean | void;
    rendered?: (sec: number) => void;
    before_update?: () => boolean | void;
    updated?: (sec: number) => void;
    before_destroy?: () => boolean | void;
    destroyed?: (sec: number) => void;
  };
})
```

## 옵션

| 옵션 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `id` | `string` | 없음 | 템플릿이자 마운트 지점으로 쓰이는 요소의 ID |
| `render` | `() => string` | 없음 | [render 축약 문법](/ko/render-shorthand) 문자열을 반환합니다 |
| `data` | `object` | `{}` | 반응형 데이터. [반응형 데이터](/ko/reactive-data)를 참조하십시오 |
| `event` | `object` | `{}` | 이벤트 핸들러. [이벤트 바인딩](/ko/event-binding)을 참조하십시오 |
| `i18n` | `object` | 없음 | 로케일 객체 또는 JSON URL. [i18n](/ko/i18n)을 참조하십시오 |
| `once` | `boolean` | `false` | `true`이면 data를 Proxy로 감싸지 않고 한 번만 렌더링합니다 |
| `option.svg` | `boolean` | `true` | [SVG 인라인화](/ko/svg-inline)를 활성화합니다 |
| `option.lazyload` | `boolean` | `true` | [이미지 지연 로딩](/ko/lazyload)을 활성화합니다 |
| `when` | `object` | 없음 | [라이프사이클 훅](/ko/lifecycle) |

`i18nLang` 옵션은 제거되었으며 지정해도 무시됩니다. 기본 로케일은 없습니다. [`lang()`](/ko/instance-api)으로 로케일을 선택하십시오. `new QUI()` 직후에 호출할 수 있습니다.

## `id`와 `render` 조합

| `id` | `render` | 결과 |
|---|---|---|
| 설정함 | 설정 안 함 | 요소의 내용이 템플릿이 되며 해당 요소가 제자리에서 업데이트됩니다 |
| 설정함 | 설정함 | `render()`의 출력이 요소의 내용을 대체하고 템플릿이 됩니다 |
| 설정 안 함 | 설정함 | 분리된 `<section class="QUIFragment">`가 생성됩니다. 결과는 [`fragment()`](/ko/instance-api)로 가져옵니다 |
| 설정 안 함 | 설정 안 함 | `[Invalid] id: not provided`를 출력하고 인스턴스는 렌더링되지 않습니다 |
| 존재하지 않는 요소를 가리킴 | 무관 | `[Not found] element: does not exist`를 출력하고 인스턴스는 렌더링되지 않습니다 |

## 상호작용

| 조합 | 결과 |
|---|---|
| `once: true` + `app.lang()` | 로케일 값은 바뀌지만 다시 렌더링되지 않습니다 |
| `option.lazyload: false` + 템플릿의 `:lazyload` | 해당 블록은 `[Internal] QUI: failed to render <kind> block`을 출력하고 다른 블록은 계속 렌더링됩니다 |
| `option.svg: false` + 템플릿의 `<temp-svg :src>` | 해당 블록은 `[Internal] QUI: failed to render <kind> block`을 출력하고 다른 블록은 계속 렌더링됩니다 |
| `when` 없음 | 훅이 실행되지 않습니다. `lifecycle` 객체, 최상위 훅, camelCase 이름은 더 이상 읽지 않습니다([지원 중단](/ko/deprecations) 참조) |
