# SVG 인라인화

이 페이지는 `<temp-svg>`가 외부 SVG 파일을 인라인 `<svg>` 요소로 바꿔 CSS로 스타일을 적용할 수 있게 하는 방식을 설명합니다.

## 문법

```demo
<div id="app">
  <temp-svg :src="icon" class="icon" @click="close"></temp-svg>
  <temp-svg src="/icons/menu.svg"></temp-svg>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { icon: "/icons/close.svg" },
    event: { close: () => {} },
  });
</script>
```

| 단계 | 동작 |
|---|---|
| 렌더링 | `<temp-svg :src>`가 `src`를 설정하고 요소를 `IntersectionObserver`에 넘깁니다 |
| 뷰포트 진입 | SVG 텍스트를 가져와 첫 번째 자식 요소를 파싱합니다 |
| 교체 | 새 `<svg>`가 원래 요소의 `id`, 모든 클래스, `onclick`을 이어받아 그 자리에 삽입되고 `<temp-svg>`는 제거됩니다 |
| 실패 | `<temp-svg>`의 내용이 `☒`가 됩니다 |

페이지에 이미 있고 정적 `src`를 가진 `<temp-svg>` 요소도 QUI 인스턴스가 초기화될 때마다 처리됩니다. 따라서 나중에 페이지에 추가된 요소는 다음 인스턴스가 처리합니다.

## 규칙

| 규칙 | 설명 |
|---|---|
| 이어받는 항목 | `id`, 클래스, `onclick`뿐입니다. 다른 속성과 이벤트는 옮겨지지 않습니다 |
| 파일 내용 | 응답의 첫 번째 요소만 사용되며 `<svg>`여야 합니다. 그 뒤의 형제 요소는 버려집니다 |
| 교차 출처 | CORS 헤더가 필요합니다 |

## 비활성화

```javascript
new QUI({ id: "app", option: { svg: false } });
```

비활성화하면 이 인스턴스는 리스너를 만들지 않습니다. 다른 인스턴스도 리스너를 만들지 않았다면 옵저버가 없으므로 템플릿의 `<temp-svg :src>`는 실패합니다. 해당 요소의 바인딩은 `[Internal]` 오류를 출력하지만 페이지의 나머지는 계속 렌더링됩니다.
