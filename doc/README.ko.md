최종 업데이트: 2026-12-06

> [!NOTE]
> 이 README는 [SKILL](https://github.com/agenvoy/skill-readme-generate)로 생성되었습니다.

***

<p align="center">
<strong>A ZERO-DEPENDENCY UI FRAMEWORK THAT RUNS WITHOUT A BUILD STEP</strong>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@pardnchiu/quickui"><img src="https://img.shields.io/npm/v/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="npm"></a>
<a href="https://www.jsdelivr.com/package/npm/@pardnchiu/quickui"><img src="https://img.shields.io/jsdelivr/npm/hm/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="Downloads"></a>
<a href="https://www.npmjs.com/package/@pardnchiu/quickui"><img src="https://img.shields.io/npm/l/@pardnchiu/quickui?include_prereleases&style=for-the-badge" alt="License"></a>
</p>

<p align="center">
<a href="../README.md">English</a> · <a href="./README.zh.md">繁體中文</a> · <a href="./README.ja.md">日本語</a> · <strong>한국어</strong> · <a href="https://quickui.pardn.io/ko/">문서</a>
</p>

***

> 블록 단위 렌더링, 일반 HTML 템플릿에서의 데이터 바인딩, 런타임 i18n을 갖춘 바닐라 JavaScript 프레임워크

> [!NOTE]
> QuickUI는 2024년 [PDRenderKit](https://github.com/pardnio/RenderJS)(현재 [RenderJS](https://renderjs.pardn.io/))에서 분리되어 그 경량 프론트엔드 프레임워크 개념을 이어받았으며, 처음에는 가상 DOM으로 다시 작성되었습니다. v1.0.0부터는 개별 바인딩 블록을 업데이트하는 방식으로 렌더링합니다.

## 목차

- [기능](#기능)
- [아키텍처](#아키텍처)
- [라이선스](#라이선스)
- [Author](#author)

## 기능

> `npm i @pardnchiu/quickui` · [문서](./doc.ko.md)

- **의존성 없음, 빌드 불필요** — 브라우저 네이티브 API만 사용하며 script 태그 하나로 기존 페이지에 QuickUI를 추가할 수 있습니다.
- **선언적 HTML 템플릿** — 보간, 반복, 조건, 양방향 바인딩, 이벤트 바인딩을 HTML 속성에 직접 작성하므로 템플릿이 곧 페이지입니다.
- **일괄 처리되는 Proxy 반응성** — 깊은 데이터 변경도 영향을 받는 바인딩 블록만 다시 계산하고 다음 애니메이션 프레임에 변경을 적용합니다.
- **런타임 i18n 전환** — 로케일은 인라인 객체와 JSON 파일 URL 중 무엇이든 받을 수 있으며, 언어를 한 번 전환하면 텍스트와 속성이 모두 다시 렌더링됩니다.
- **이미지 지연 로딩과 SVG 인라인화 내장** — IntersectionObserver로 이미지 로딩을 늦추고, 외부 SVG가 뷰포트에 들어오면 스타일을 적용할 수 있는 노드로 인라인화합니다.

## 아키텍처

> [전체 아키텍처](./architecture.ko.md)

```mermaid
graph TB
    A[HTML 템플릿 / render 함수] --> B[바인딩 블록과 의존성 색인]
    D[Proxy 반응형 데이터] --> C[부분 업데이트]
    E[i18n 로케일 데이터] --> D
    B --> C
    G[라이프사이클] -.-> C
    C -->|requestAnimationFrame| F[실제 DOM]
    F --> H[이미지 지연 로딩 / SVG 인라인화]
```

## 라이선스

이 프로젝트는 [MIT LICENSE](../LICENSE)에 따라 라이선스가 부여됩니다.

## Author

Just [open an issue](https://github.com/pardnchiu/QuickUI/issues/new) to share an idea.

<a href="https://github.com/pardnchiu/QuickUI/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pardnchiu/QuickUI&cache_bust=2026-11-29" alt="QuickUI contributors" />
</a>

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
