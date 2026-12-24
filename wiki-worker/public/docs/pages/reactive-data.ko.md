# 반응형 데이터

이 페이지는 `app.data`가 변경을 감지하는 방식, 다시 렌더링이 일어나는 시점, 다시 렌더링을 일으키지 않는 쓰기를 설명합니다.

## 동작 방식

`data` 옵션은 `createReactiveObject`에 의해 재귀적으로 `Proxy`로 감싸집니다. 중첩 객체를 읽으면 새 Proxy가 반환되며, 새 값이 이전 값과 다른(`!==`) 쓰기는 최상위 키(`user.name`이면 `user`)를 기록하고 라이프사이클에 업데이트 예약을 요청합니다. 기록된 키를 참조하는 바인딩 블록만 다시 계산됩니다. [렌더링 파이프라인](/ko/rendering-pipeline)을 참조하십시오.

```demo
<div id="app">
  <p>{{ count }} · {{ user.name }} · {{ LENGTH(items) }}</p>
  <button @click="update">Update</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { count: 0, user: { name: "Pardn" }, items: [] },
    event: {
      update: () => {
        app.data.count++;
        app.data.user.name = "Chiu";
        app.data.items.push("A");
      },
    },
    when: {
      updated: () => console.log("updated", app.data.count),
    },
  });
</script>
```

세 쓰기 모두 업데이트를 일으킵니다. 같은 태스크에서 이루어진 쓰기는 한 번의 업데이트로 합쳐져 다음 애니메이션 프레임에 적용됩니다.

## 업데이트를 일으키는 쓰기

| 쓰기 | 발생 여부 |
|---|---|
| `app.data.key = value`(값이 바뀜) | 예 |
| 중첩 속성, 배열 인덱스, `push` / `splice` | 예 |
| 같은 값 쓰기 | 아니요 |
| `delete app.data.key` | 아니요. Proxy가 삭제를 가로채지 않습니다 |
| `app.data = { ... }`로 교체 | 아니요. 교체한 값은 Proxy가 아닙니다 |
| `once: true` | 아니요. data가 감싸지지 않고 한 번만 렌더링됩니다 |

## 접근 시점

`app.data`는 i18n을 다 불러온 뒤에 할당됩니다. `i18n`이 없어도 다음 마이크로태스크까지 미뤄집니다. `new QUI()` 직후 동기적으로 쓴 값은 플레이스홀더 객체에 기록되어 사라집니다. [`rendered` 훅](/ko/lifecycle)이나 이벤트 핸들러 안에서 읽고 쓰십시오.

## 템플릿 조회 규칙

| 규칙 | 설명 |
|---|---|
| 경로 | 중첩된 값에는 `.`을 사용합니다. 예: `{{ user.name }}` |
| 스코프 | 현재 `:for` 항목의 데이터를 먼저 찾고, 그다음 루트 data를 찾습니다 |
| 값이 없음 | `{{ }}` 플레이스홀더가 작성한 그대로 페이지에 남습니다 |
| 사용 가능한 타입 | 문자열, 숫자, 불리언, 배열, 일반 객체. 함수와 `Date`는 `:for` / `:if` 블록이 사용하는 스냅샷에서 사라집니다 |
