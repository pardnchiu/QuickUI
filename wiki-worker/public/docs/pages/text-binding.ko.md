# 텍스트 바인딩

이 페이지는 `{{ }}`로 데이터를 텍스트에 쓰는 방법과 `:html`로 HTML을 삽입하는 방법을 설명합니다.

## `{{ value }}`

```demo
<div id="app">
  <h1>{{ title }}</h1>
  <p>{{ user.name }} · {{ LENGTH(items) }} items</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { title: "QuickUI", user: { name: "Pardn" }, items: [1, 2, 3] },
  });
</script>
```

| 규칙 | 설명 |
|---|---|
| 허용 문자 | 영문자, 숫자, 밑줄, `.`. [내장 함수](/ko/built-in-functions)로 감쌀 수 있습니다 |
| 공백 | `{{title}}`과 `{{ title }}` 모두 동작합니다 |
| 값이 없음 | `{{ title }}`이 작성한 그대로 페이지에 남습니다 |
| 지역화 | `{{ i18n.key }}`는 현재 로케일을 읽습니다. 로케일이 선택되지 않았거나 키가 없으면 원래 문자열 `i18n.key`가 표시됩니다. [i18n](/ko/i18n)을 참조하십시오 |
| 위치 | 텍스트 노드에서만 치환됩니다. 일반 속성 안의 `{{ }}`는 그대로 두므로 속성에는 [속성 바인딩](/ko/attribute-binding)을 사용하십시오 |

## `:html`

```demo
<div id="app">
  <section :html="content"></section>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { content: "<b>bold</b> text" },
  });
</script>
```

`:html`은 값을 `innerHTML`에 기록합니다. data 값이 빈 문자열이면 내용이 비워지고, 일치하는 data가 없으면 속성 값 자체가 기록됩니다. 내용은 정제되지 않으므로 이스케이프하지 않은 사용자 입력을 절대 전달하지 마십시오. 그렇지 않으면 페이지가 XSS에 노출됩니다.
