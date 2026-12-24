# 속성 바인딩

이 페이지는 `:` 또는 `q-` 접두사로 데이터를 HTML 속성에 바인딩하는 방법과 `:hide`가 평가되는 방식을 설명합니다.

## 문법

```demo
<div id="app">
  <a :href="link" :title="label">{{ label }}</a>
  <img :src="avatar" :alt="name" />
  <button q-data-id="userId">Edit</button>
  <a :href="/user/{{ userId }}">Profile</a>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: {
      link: "https://quickui.pardn.io",
      label: "Docs",
      avatar: "https://quickui.pardn.io/favicon.png",
      name: "QuickUI",
      userId: 42,
    },
    when: {
      rendered: () => [...$("app").children].forEach((e) => console.log(e.outerHTML)),
    },
  });
</script>
```

| 접두사 | 설명 |
|---|---|
| `:` | 표준 형식입니다. 예: `:href` |
| `q-` | 동등한 형식입니다. 예: `q-href`. 속성 이름에 `:`를 허용하지 않는 도구 체인에서 유용합니다 |

속성 값은 먼저 데이터 경로로 조회되며, 일치하는 것이 없으면 값 자체가 사용됩니다. 값에 `{{ }}`가 포함되어 있으면 첫 번째 `{{ }}`만 치환되고 앞뒤 텍스트는 유지됩니다. 원래의 `:` 속성은 그 후 제거됩니다.

## 분배 규칙

| 속성 | 기록 방식 |
|---|---|
| `:id`, `:src`, `:alt`, `:href` | `setAttribute`. `<div>`와 커스텀 요소를 포함한 모든 요소에 적용됩니다(`<temp-svg :src>`는 [SVG 인라인화](/ko/svg-inline)가 처리합니다) |
| `:html` | `innerHTML`. [텍스트 바인딩](/ko/text-binding)을 참조하십시오 |
| `:` 접두사이며 이름이 CSS 속성과 일치하는 경우(`:width`, `:color` 등) | `style`에 기록됩니다. [스타일 바인딩](/ko/style-binding)을 참조하십시오 |
| `:hide` | 참 값이면 `display: none`을 설정합니다 |
| `:lazyload` | [이미지 지연 로딩](/ko/lazyload)을 참조하십시오 |
| 그 밖의 속성(`:title`, `:data-id`, `:value` 등) | 접두사를 제거하고 `setAttribute`합니다 |

CSS 속성과 일치하는 이름은 항상 `style`로 갑니다. `<img :width="w">`는 `width` 속성이 아니라 CSS `width`를 설정합니다.

## `:hide`

```demo
<div id="app">
  <div :hide="isHidden">Content</div>
  <button @click="toggle">Toggle</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { isHidden: false },
    event: {
      toggle: () => {
        app.data.isHidden = !app.data.isHidden;
      },
    },
    when: {
      updated: () => console.log(app.data.isHidden, $("app").children[0].outerHTML),
    },
  });
</script>
```

| 값 | 결과 |
|---|---|
| `true`, 0이 아닌 숫자, 비어 있지 않은 문자열 | 숨김 |
| `false`, `0`, `"0"`, 빈 문자열 | 표시됩니다. 값은 `hide` 속성으로 기록됩니다(예: `hide="false"`) |
| data에 없는 키 | 속성 값 자체(비어 있지 않은 문자열)가 사용되므로 요소가 숨겨집니다 |

문자열 `"false"`는 참 값이므로 요소를 숨깁니다. 불리언을 사용하십시오.

한 번 숨겨진 뒤에는 값을 거짓 값으로 되돌려도 `display: none`이 제거되지 않아 요소가 계속 숨겨져 있습니다. 위 미리 보기에서 Toggle을 두 번 누르면 재현할 수 있습니다.

## 지역화된 속성 값

값이 `i18n.key`인 속성은 현재 로케일의 번역으로 치환됩니다. 예: `placeholder="i18n.search"`. 로케일이 선택되지 않았거나 키가 없으면 원래 문자열 `i18n.search`가 그대로 남습니다. 속성은 한 단계 키만 지원하며, 중첩된 키는 `[Invalid]` 오류를 출력하고 원래 문자열을 유지합니다. [i18n](/ko/i18n)을 참조하십시오.
