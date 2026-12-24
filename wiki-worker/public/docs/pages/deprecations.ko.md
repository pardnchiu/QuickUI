# 지원 중단

이 페이지는 제거된 작성 방식과 그 대체 방법을 정리합니다.

## 제거됨

이 페이지의 모든 작성 방식은 Removed in v1.0.0입니다. 이를 처리하는 마지막 버전은 v0.6.22입니다.

### 라이프사이클

snake_case 이름을 쓴 `when` 객체만 처리되며, 다른 방식으로 작성한 훅은 더 이상 실행되지 않습니다.

| 제거된 항목 | 대체 방법 |
|---|---|
| `lifecycle: { ... }` 객체 | `when: { ... }` |
| 옵션 최상위에 둔 훅(`new QUI({ rendered() {} })` 등) | `when` 안으로 옮기십시오 |
| `beforeRender` | `before_render` |
| `beforeUpdate` | `before_update` |
| `beforeDestroy` | `before_destroy` |

```javascript
new QUI({
  id: "app",
  when: {
    before_render: () => {},
  },
});
```

[라이프사이클 훅](/ko/lifecycle)을 참조하십시오.

### 로케일

| 제거된 항목 | 대체 방법 |
|---|---|
| `i18nLang` 옵션 | `new QUI(...)` 다음에 `app.lang("zh")`를 호출하십시오. 기본 로케일은 없습니다 |

[i18n](/ko/i18n)을 참조하십시오.

### 스타일 바인딩

| 제거된 항목 | 대체 방법 |
|---|---|
| `:bg-color`, `:bg-image`, `:bg-size` 같은 `:bg-*`(현재는 일반 `bg-color` 속성이 설정됨) | `:background-color`, `:background-image`, `:background-size` |
| `:box-sahdow`(예전의 철자가 틀린 이름) | `:box-shadow` |
| `:borderRadius`, `:backgroundColor` 같은 camelCase 스타일 이름(HTML이 속성 이름을 소문자로 바꾸므로 일반 속성이 됨) | `:border-radius`, `:background-color` |

표준 kebab-case CSS 속성 이름은 영향을 받지 않습니다. [스타일 바인딩](/ko/style-binding)을 참조하십시오.

### 렌더링 효과

| 제거된 항목 | 대체 방법 |
|---|---|
| 루트 요소의 `effect="fade-in"`, `effect="expand"`, `mask`, `animation="fade-in"` / `animation="expand"` | 직접 작성한 CSS. [렌더링 효과](/ko/effects)를 참조하십시오 |
| `:lazyload`용 `:effect="circle"` 로딩 스피너 | `<img>`에 직접 작성한 CSS |

이 속성들은 이제 아무 효과 없이 요소에 남으며, `:animation`은 일반 스타일 바인딩으로 처리됩니다.

### 인스턴스 속성

| 제거된 항목 | 대체 방법 |
|---|---|
| `isScheduled`, `lazyloadObserver` | 없음. 읽으면 `undefined`가 반환됩니다 |
| `body` | `element` |
