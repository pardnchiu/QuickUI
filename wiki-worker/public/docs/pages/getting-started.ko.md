# 시작하기

이 페이지는 QuickUI를 설치하고 첫 번째 데이터 객체를 페이지에 바인딩하는 방법을 설명합니다.

## 사전 요구 사항

| 항목 | 요구 사항 |
|---|---|
| 브라우저 | ES2022, `Proxy`, `IntersectionObserver`, `structuredClone` 지원 |
| HTTP 서버 | 외부 `i18n` 파일이나 `<temp :path>`를 사용할 때 필요합니다. `file://`에서는 `fetch`가 실패합니다 |
| Node.js | 소스에서 빌드할 때만 필요합니다 |

## 설치

### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
```

스크립트를 불러오면 `QUI`, `_`, `$` 세 개의 전역이 등록됩니다. [전역 헬퍼](/ko/global-helpers)를 참조하십시오.

### npm

```bash
npm i @pardnchiu/quickui
```

### ESM

```javascript
import { QUI } from "@pardnchiu/quickui";
```

`package.json`의 `module`이 `dist/QuickUI.esm.js`를 가리키므로 번들러는 패키지 이름만 쓴 import를 ESM 빌드로 해석합니다. ESM 빌드는 CDN 빌드와 같은 코드의 끝에서 `window.QUI`를 export한 것이므로, import해도 전역이 등록됩니다.

### 소스에서 빌드

```bash
git clone https://github.com/pardnchiu/QuickUI.git
cd QuickUI
npm install
npm run build:once
```

`build:once`는 `tsc`를 실행해 `src/`를 `src/QuickUI.debug.js`로 묶은 뒤, terser가 `dist/QuickUI.js`와 `dist/QuickUI.esm.js`를 생성합니다.

## 첫 번째 앱

```demo
<div id="app">
  <h1>{{ title }}</h1>
  <p>{{ description }}</p>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: {
      title: "Hello QuickUI",
      description: "A lightweight frontend framework",
    },
  });
</script>
```

`id`는 기존 요소를 가리키며 그 내용이 템플릿이 됩니다. 나중에 `app.data.title`을 바꾸면 다음 애니메이션 프레임에서 바인딩된 텍스트가 업데이트됩니다.

## 다음 단계

| 목표 | 페이지 |
|---|---|
| 템플릿 문법 익히기 | [텍스트 바인딩](/ko/text-binding), [조건부 렌더링](/ko/conditional-rendering), [반복 렌더링](/ko/loop-rendering) |
| 사용자 입력 처리 | [이벤트 바인딩](/ko/event-binding), [양방향 바인딩](/ko/two-way-binding) |
| 모든 옵션 찾아보기 | [생성자 옵션](/ko/constructor-options) |
