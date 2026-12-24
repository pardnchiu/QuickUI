# 블록 삽입

이 페이지는 `<temp :path>`로 외부 HTML 파일을 템플릿에 불러오는 방법을 설명합니다.

## 문법

```demo
<div id="app">
  <temp :path="/components/header.html"></temp>
  <temp :path="footerUrl"></temp>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { title: "QuickUI", footerUrl: "/components/footer.html" },
  });
</script>
```

`header.html`의 내용은 `<temp>` 요소 자체를 대체합니다. 삽입된 내용에서는 `{{ }}`, `:for`, `:if`를 비롯한 모든 디렉티브를 사용할 수 있습니다.

## 규칙

| 규칙 | 설명 |
|---|---|
| 태그 | `:path`는 `<temp>`에서만 동작합니다 |
| 경로 | 먼저 데이터 키로 조회하고, 없으면 URL로 사용합니다 |
| 디렉티브와 같은 요소 | 한 요소에 `:path`와 `:for`, `:if`, `:else-if`, `:elif`, `:else`를 함께 쓰면 `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element`를 출력하고 `:path`는 무시됩니다. `<temp :path>`를 해당 요소 안쪽에 두십시오 |
| `:for` / `:if` 바깥 | 초기화 시 어떤 디렉티브보다 먼저 한 번만 불러옵니다. 나중에 데이터를 바꿔도 다시 불러오지 않습니다 |
| `:for` / `:if` 안쪽 | 해당 블록이나 항목이 렌더링될 때마다 `:for`와 `:if` 이후에 불러오며, 삽입된 내용에 대해 `:for`와 `:if`가 다시 실행됩니다. 경로에 반복 변수를 사용할 수 있습니다. 캐싱은 브라우저 HTTP 캐시에 맡깁니다 |
| 중첩된 `:path` | 불러온 내용 안의 `<temp :path>`는 항상 펼쳐집니다. 자기 자신을 불러오는 파일은 무한 반복됩니다 |
| 빈 경로 | 비어 있는 `:path`나 데이터 값이 비어 있는 경우는 건너뛰며 `<temp>` 요소는 빈 채로 남습니다 |
| 실행 환경 | HTTP 서버가 필요합니다. `file://`에서는 `fetch`가 실패합니다 |

## 실패 사례

| 사례 | 결과 |
|---|---|
| 404 등 2xx가 아닌 상태 | `[Upstream] :path: "/components/header.html" responded HTTP 404`를 출력하고 해당 `<temp>`를 제거합니다 |
| 네트워크 오류 또는 CORS 거부 | `[Unavailable] :path: "/components/header.html" failed to connect`를 출력하고 해당 `<temp>`를 제거합니다 |

불러오기에 실패해도 제거되는 것은 해당 `<temp>`뿐이며, 컴포넌트의 나머지는 계속 렌더링됩니다. 배포 전에 모든 `:path`가 실제로 존재하는 파일을 가리키는지 확인하십시오.
