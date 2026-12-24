# render 축약 문법

이 페이지는 `render` 옵션이 반환하는 축약 문자열 형식과, 이 형식으로 표현할 수 있는 디렉티브와 없는 디렉티브를 설명합니다.

## 형식

```text
tag#id.class1.class2(key: "value", key2: "value")[ children ]
```

| 부분 | 설명 |
|---|---|
| `tag` | 태그 이름. 필수입니다. 영문자, 숫자, `-`, `_`를 쓸 수 있으므로 `my-card` 같은 커스텀 요소도 전체 이름을 유지합니다 |
| `#id`, `.class` | 선택 사항입니다. 클래스는 여러 개 지정할 수 있습니다 |
| `( ... )` | 속성. `key: "value"`를 쉼표나 공백으로 구분합니다 |
| `[ ... ]` | 자식. 중첩 요소나 큰따옴표로 감싼 텍스트이며 여러 줄에 걸쳐도 됩니다 |
| `"text"` | `innerHTML`로 파싱되므로 HTML 엔티티를 사용할 수 있습니다 |

```demo
<div id="app"></div>

<script>
  const app = new QUI({
    id: "app",
    data: { title: "QuickUI", link: "https://quickui.pardn.io" },
    event: { open: () => {} },
    render: () => `
      section.hero[
        h1[ "{{title}}" ]
        a(q-href: "link", qe-click: "open")[ "Docs" ]
      ]
    `,
  });
</script>
```

## 공백

큰따옴표 안의 모든 공백은 속성 값을 포함해 제거됩니다. 공백이 필요하면 HTML 엔티티를 사용하십시오.

```text
p[ "Hello World" ]
p[ "Hello&#32;World" ]
```

첫 번째 줄은 HelloWorld로, 두 번째 줄은 Hello World로 렌더링됩니다.

## 사용 가능한 디렉티브

속성 이름에는 영문자, 숫자, `-`, `_`만 쓸 수 있으므로 `:`나 `@`로 시작하는 디렉티브는 작성할 수 없습니다.

| 기능 | 축약 문법 형식 |
|---|---|
| 텍스트 보간 | `"{{title}}"` |
| 속성 바인딩 | `q-` 접두사. 예: `q-href`, `q-html`, `q-hide` |
| 이벤트 | `qe-` 접두사. 예: `qe-click` |
| `:for`, `:if`, `:model`, `<temp :path>` | 지원하지 않습니다 |

반복이나 조건이 필요하면 대신 `id`와 HTML 템플릿을 사용하십시오.
