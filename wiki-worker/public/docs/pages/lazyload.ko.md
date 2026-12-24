# 이미지 지연 로딩

이 페이지는 `:lazyload`가 이미지를 뷰포트에 들어올 때만 불러오는 방식과, 실패했을 때 사용되는 대체 이미지를 설명합니다.

## 문법

```demo
<div id="app">
  <img :lazyload="photo" width="240" />
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { photo: "/static/image/cover.png" },
  });
</script>
```

| 단계 | 동작 |
|---|---|
| 최초 렌더링 | `src`에 투명한 플레이스홀더가 설정됩니다(`:effect`로는 더 이상 바뀌지 않습니다) |
| 뷰포트 진입 | `IntersectionObserver`가 실행되어 `HEAD`, 이어서 `GET`을 보내고 `src`를 blob URL로 설정합니다 |
| 그 이후 | `lazyload` 속성이 제거됩니다. `effect` 등 다른 속성은 남습니다 |
| 이후 렌더링 | 아직 로딩을 기다리는 이미지는 회전하는 로딩 이미지가 `src`로 설정되고 다시 관찰됩니다. 그 밖의 이미지(최초 렌더링 이후 생성된 이미지, 예를 들어 새 `:for` 항목 포함)는 지연 로딩 없이 바로 `src`가 설정됩니다 |

QuickUI가 렌더링하지 않았더라도 페이지에 이미 있고 `lazyload="url"` 속성을 가진 `<img>` 요소는 QUI 인스턴스가 초기화될 때마다 관찰 대상이 됩니다. 따라서 나중에 페이지에 추가된 이미지는 다음 인스턴스가 처리합니다.

## 실패 처리

| 사례 | `src` |
|---|---|
| 메시지가 `Load failed`인 `TypeError`(Safari의 CORS 실패) 또는 이미지 `Event` | 원래 URL을 그대로 사용합니다 |
| 그 밖의 오류(404, 그리고 Chrome처럼 메시지가 다른 브라우저의 CORS 실패 포함) | `https://cdn.jsdelivr.net/gh/pardnchiu/PDRenderKit@latest/static/image/404.svg` |

교차 출처 이미지는 서버가 CORS 헤더를 보내도록 하십시오. 그렇지 않으면 Chrome에서 404 대체 이미지가 표시됩니다.

## 비활성화

```javascript
new QUI({ id: "app", option: { lazyload: false } });
```

비활성화하면 이 인스턴스는 리스너를 만들지 않습니다. 다른 인스턴스도 리스너를 만들지 않았다면 옵저버가 없으므로 템플릿의 `:lazyload`는 실패합니다. 해당 요소의 바인딩은 `[Internal]` 오류를 출력하지만 페이지의 나머지는 계속 렌더링됩니다. 대신 `:src`를 사용하십시오.
