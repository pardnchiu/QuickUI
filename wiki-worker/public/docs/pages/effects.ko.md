# 렌더링 효과

이 페이지는 내장 렌더링 효과가 제거된 사실을 기록하고, 직접 작성한 CSS로 같은 결과를 얻는 방법을 보여 줍니다.

## 제거됨

Removed in v1.0.0. 내장 효과가 있는 마지막 버전은 v0.6.22입니다. QuickUI는 더 이상 페이지에 `<style>`을 삽입하지 않으며 렌더링 효과도 처리하지 않습니다. 다음 항목은 효과가 없습니다.

| 제거된 항목 | 현재 동작 |
|---|---|
| 루트 요소의 `effect="fade-in"` / `effect="expand"` | 속성은 요소에 남습니다. `show` 클래스가 추가되지 않고 `min-height`도 설정되지 않습니다 |
| 루트 요소의 `mask` 로딩 마스크 | 속성은 요소에 남습니다. 오버레이는 그려지지 않습니다 |
| 루트 요소의 `animation="fade-in"` / `animation="expand"` | 무시되며 속성은 요소에 남습니다 |
| `:animation="fade-in"` / `:animation="expand"` | 일반 [스타일 바인딩](/ko/style-binding)으로 처리되어 `style.animation`에 기록됩니다 |
| `<img :lazyload>`의 `:effect="circle"` | 더 이상 로딩 스피너를 선택하지 않습니다. [이미지 지연 로딩](/ko/lazyload)을 참조하십시오 |

제거된 작성 방식의 전체 목록은 [지원 중단](/ko/deprecations)을 참조하십시오.

## 직접 작성한 CSS 사용

전환 효과는 스타일시트에 작성하고 `rendered` 훅에서 클래스를 추가합니다.

```demo
<style>
  #app { opacity: 0; transition: opacity 0.3s; }
  #app.ready { opacity: 1; }
</style>

<div id="app">
  <p>{{ message }}</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { message: "Hello QuickUI" },
    when: {
      rendered: () => $("app").classList.add("ready"),
    },
  });
</script>
```

펼침 효과와 스켈레톤 효과도 같은 방법으로 구현합니다. 초기 상태를 CSS로 지정하고 `when.rendered`에서 전환하십시오. [라이프사이클 훅](/ko/lifecycle)을 참조하십시오.
