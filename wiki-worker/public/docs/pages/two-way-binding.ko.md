# 양방향 바인딩

이 페이지는 `:model`이 폼 입력을 데이터에 다시 기록하는 방식을 설명합니다.

## 문법

```demo
<div id="app">
  <input type="text" :model="username" />
  <p>Hello, {{ username }}</p>
</div>

<script>
  const app = new QUI({ id: "app", data: { username: "" } });
</script>
```

## 요소별 동작

| 요소 | 이벤트 | `app.data[key]`에 기록되는 값 |
|---|---|---|
| 텍스트 `<input>`, `<textarea>` | `keyup`, `change` | `value`. 비어 있으면 `""` |
| `<select>` | `change` | 선택된 option의 `value` |
| `<input type="checkbox">`, `<input type="radio">` | `change` | 페이지에서 같은 `name`과 `type`을 가진 체크된 모든 input의 값을 `,`로 이은 것 |

그 밖의 요소에 붙인 `:model`은 무시됩니다.

## 키 경로

최상위 키만 지원합니다. `:model="form.name"` 같은 중첩 경로는 `[Invalid] :model: "form.name" nested paths are not supported, only top-level keys`를 출력하고 해당 요소는 바인딩되지 않습니다.
