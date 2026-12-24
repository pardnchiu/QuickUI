# 스타일 바인딩

이 페이지는 `:[CSS property]`로 데이터를 인라인 스타일에 직접 바인딩하는 방법을 설명합니다.

## 문법

```demo
<div id="app">
  <button :width="width" :background-color="color">Save</button>
</div>

<script>
  const app = new QUI({ id: "app", data: { width: "120px", color: "#3498db" } });
</script>
```

결과:

```html
<button style="width: 120px; background-color: #3498db;">Save</button>
```

| 규칙 | 설명 |
|---|---|
| 이름 | camelCase 형태가 `element.style`에 존재하는 kebab-case CSS 속성 이름 |
| 값 | data 값 또는 속성 값 자체이며 단위를 포함합니다. 예: `"120px"` |
| 접두사 | `:`만 가능합니다. `q-width`는 `style`에 도달하지 않고 대신 `width` 속성을 설정합니다 |
| `:animation` | `fade-in`과 `expand`를 포함해 다른 속성과 마찬가지로 `style.animation`에 기록됩니다. 내장 [렌더링 효과](/ko/effects)는 제거되었습니다 |

## 예전 이름

| 예전 이름 | 상태 | 대체 방법 |
|---|---|---|
| `:bg-color`, `:bg-image` 같은 `:bg-*` | 제거됨. `:bg-color`는 이제 일반 `bg-color` 속성을 설정합니다 | `:background-color`, `:background-image` |
| `:box-sahdow` | 제거됨 | `:box-shadow` |
| `:borderRadius`, `:backgroundColor` 같은 camelCase | 지원하지 않음. HTML이 속성 이름을 소문자로 바꾸므로 `borderradius` 같은 일반 속성이 됩니다 | `:border-radius`, `:background-color` |

[지원 중단](/ko/deprecations)을 참조하십시오.
