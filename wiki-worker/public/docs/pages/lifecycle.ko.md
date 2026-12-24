# 라이프사이클 훅

이 페이지는 `when` 옵션의 각 훅이 언제 실행되고 무엇을 받는지, 그리고 렌더링을 취소하는 방법을 설명합니다.

## 문법

```demo
<div id="app">
  <p>{{ count }}</p>
  <button @click="add">+1</button>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { count: 0 },
    event: {
      add: () => app.data.count++,
    },
    when: {
      before_render: () => {},
      rendered: (sec) => console.log("rendered in", sec),
      before_update: () => app.data.count < 10,
      updated: (sec) => console.log("updated in", sec),
    },
  });
</script>
```

## 훅 목록

| 훅 | 실행 시점 | 인수 | `false` 반환 시 |
|---|---|---|---|
| `before_render` | 최초 렌더링 전 | 없음 | 최초 렌더링을 취소합니다. 원래 템플릿이 화면에 남습니다 |
| `rendered` | 최초 렌더링이 DOM에 반영된 후 | 소요 시간(초) | 효과 없음 |
| `before_update` | 데이터 변경 후 현재 태스크가 끝났을 때 | 없음 | 이번 업데이트를 취소합니다. 기록된 변경은 다음 업데이트에서 적용됩니다 |
| `updated` | 업데이트가 DOM에 반영된 후 | 소요 시간(초) | 효과 없음 |
| `before_destroy` | 현재 버전에서는 실행되지 않습니다 | 없음 | 없음 |
| `destroyed` | 현재 버전에서는 실행되지 않습니다 | 없음 | 없음 |

`before_destroy`와 `destroyed`는 받아들여지지만 `QUI`에는 공개된 파기 메서드가 없으므로 호출되지 않습니다.

## 규칙

| 규칙 | 설명 |
|---|---|
| 취소 | 동기적으로 반환한 `false`만 취소합니다. `async` 함수는 Promise를 반환하므로 취소할 수 없습니다 |
| 업데이트 일괄 처리 | 같은 태스크에서 이루어진 여러 쓰기는 `before_update` / `updated`를 한 번만 일으킵니다. 업데이트는 다음 애니메이션 프레임에 적용됩니다 |
| 데이터 읽기 | `app.data`는 `rendered`부터 사용할 수 있습니다. [반응형 데이터](/ko/reactive-data)를 참조하십시오 |

## 제거된 작성 방식

훅은 위의 snake_case 이름으로 `when`에서만 읽습니다. `lifecycle` 객체 안, 옵션 최상위, 또는 camelCase 이름(`beforeRender`, `beforeUpdate`, `beforeDestroy`)으로 작성한 훅은 제거되어 더 이상 실행되지 않습니다. [지원 중단](/ko/deprecations)을 참조하십시오.
