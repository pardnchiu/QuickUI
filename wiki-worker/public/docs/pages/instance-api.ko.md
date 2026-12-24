# 인스턴스 API

이 페이지는 `new QUI()`가 반환하는 인스턴스에서 사용할 수 있는 메서드와 속성을 정리합니다.

## 메서드

| 메서드 | 시그니처 | 설명 |
|---|---|---|
| `lang` | `lang(code: string): void` | 로케일을 설정하고 모든 `i18n.` 바인딩을 업데이트합니다. `code`가 `i18n`에 없으면 무시됩니다 |
| `fragment` | `fragment(): Promise<DocumentFragment>` | 한 번 더 렌더링하고 루트 요소 자식 노드의 사본을 반환합니다 |

### `lang()`

```javascript
const app = new QUI({
  id: "app",
  i18n: { en: { title: "Hello" }, zh: { title: "你好" } },
});
app.lang("en");
```

| 규칙 | 설명 |
|---|---|
| 기본 로케일 없음 | `lang()`을 호출하기 전까지는 로케일이 선택되지 않으며 모든 `i18n.` 키가 원래 텍스트로 표시됩니다. 예: `i18n.title` |
| 초기화 전 | 호출은 대기열에 들어가며 i18n을 다 불러온 뒤 `code`가 정의되어 있으면 적용됩니다. `new QUI()` 직후에 호출하든 `new QUI({...}).lang("en")`처럼 체이닝하든 모두 동작합니다 |
| 반환 값 | `undefined`. 체이닝해도 인스턴스가 반환되지 않으므로 필요하면 먼저 참조를 보관하십시오 |
| `once: true` | 로케일 값은 바뀌지만 다시 렌더링되지 않습니다 |

### `fragment()`

```demo
<script>
  const card = new QUI({
    render: () => `div.card[ h2[ "{{title}}" ] ]`,
    data: { title: "QuickUI" },
    when: {
      rendered: async () => {
        document.body.append(await card.fragment());
      },
    },
  });
</script>
```

| 규칙 | 설명 |
|---|---|
| 렌더링 | `before_update` / `updated`를 호출하지 않고 모든 바인딩 블록을 한 번 다시 계산합니다 |
| 텍스트 노드 | 앞뒤 공백이 제거됩니다 |
| 주석 노드 | `:for` / `:if` 주석 표식은 건너뜁니다 |
| 반환 값 | 사본입니다. 변경해도 인스턴스에 영향을 주지 않으며 이후 업데이트도 반영되지 않습니다 |
| 호출 시점 | data가 준비된 `rendered` 이후에 호출하십시오. 초기화 전에 호출하면 `[Conflict] QUI: not initialized yet, cannot call fragment()`를 출력하고 빈 `DocumentFragment`를 반환합니다 |

## 속성

| 속성 | 타입 | 설명 |
|---|---|---|
| `data` | `Proxy` | 반응형 데이터. [반응형 데이터](/ko/reactive-data)를 참조하십시오 |
| `event` | `Record<string, Function>` | 원래의 `event` 옵션 객체 |
| `element` | `Element` | 마운트된 루트 요소. `id`가 없으면 `QUIFragment` section |

`data`, `event`, `element`는 i18n을 다 불러온 뒤에 할당됩니다. `isScheduled`와 `lazyloadObserver`는 제거되었으며 읽으면 `undefined`입니다. [지원 중단](/ko/deprecations)을 참조하십시오.
