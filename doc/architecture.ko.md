# QuickUI - 아키텍처

최종 업데이트: 2026-12-06

> [README](./README.ko.md)로 돌아가기

## 개요

```mermaid
graph TB
    A["기존 DOM 또는 render 축약 문법"] --> S[":path 가져오기 및 바인딩 스캔"]
    S --> I["최상위 키로 블록 색인"]
    P["Proxy 데이터와 로케일"] --> L["예약 및 변경된 키 수집"]
    L --> Q["바인딩 선택 및 업데이트 계획"]
    I --> Q
    Q -->|for / if| V["vDOM이 블록 템플릿 확장"]
    Q -->|text / attr| J["애니메이션 프레임에서 적용"]
    V --> J
    J --> D["실제 DOM"]
    D --> O["이미지 지연 로딩과 SVG 인라인화"]
```

## 모듈: 템플릿 파서(htmlParser)

`render`가 반환하는 축약 문자열(`tag#id.class(attr)[children]`)을 `DocumentFragment`로 파싱합니다. QUI는 바인딩 블록을 스캔하기 전에 이를 마운트합니다.

```mermaid
graph LR
    subgraph htmlParser
        A[축약 문자열] --> B[태그 / id / class 파싱]
        B --> C[속성 파싱]
        C --> D[자식 재귀 파싱]
        D --> E[DocumentFragment]
    end
    E --> F[QUI 바인딩 스캔]
```

## 모듈: vDOM

`vDOM`은 선택된 구조 블록을 복제한 템플릿 노드와 데이터 스냅숏으로부터 확장합니다. QUI는 그 결과로 실제 노드를 생성합니다.

```mermaid
graph TB
    A["템플릿 복제 및 루프 스코프 적용"] --> B[updateChildren]
    B --> C[":for 확장 및 :if 해석"]
    C --> D[":path로 외부 HTML 가져오기"]
    D --> E[":for와 :if 재실행"]
    E --> F["텍스트 보간과 i18n 해석"]
    F --> G["QUI가 노드를 생성하고 바인딩 적용"]
```

## 모듈: QUI 코어

QUI는 `for`, `if`, `text`, `attr` 블록을 최상위 데이터 키로 색인합니다. 주석 앵커가 구조 블록을 표시합니다. 루프는 `:key`(또는 배열 인덱스나 객체 키)로 매칭하며, 항목 스냅숏이 여전히 일치하고 다른 템플릿 의존성이 바뀌지 않았으면 노드를 재사용합니다. 조건 블록은 렌더링된 노드를 교체하고, 텍스트와 속성은 제자리에서 업데이트됩니다. 렌더링에 실패한 블록은 `[Internal]`을 로그로 남기며 다른 블록은 계속 렌더링됩니다. 오류와 로그는 `[Label] target: reason` 형식으로 `console.*`를 통해 직접 출력됩니다.

```mermaid
graph TB
    A["루트와 자식 스캔"] --> B["블록과 의존성 등록"]
    B --> C[updateVdom]
    K["변경된 키 또는 전체 렌더링"] --> C
    C --> D["루프 키 매칭 및 스냅숏 비교"]
    C --> E["영향받는 조건 분기 렌더링"]
    C --> F["변경된 텍스트와 속성 해석"]
    D --> J[requestAnimationFrame]
    E --> J
    F --> J
    J --> R["노드 재사용, 이동, 교체 또는 업데이트"]
```

## 모듈: 반응형 데이터

`createReactiveObject`는 데이터를 재귀적인 Proxy로 감싸고 변경된 경로를 보고하여 업데이트를 트리거합니다.

```mermaid
graph LR
    subgraph createReactiveObject
        A[get] -->|값이 객체| B[재귀적으로 Proxy로 감싸기]
        C[set] -->|이전 값과 새 값이 다름| D[callback]
    end
    D --> K["최상위 데이터 키 기록"] --> E[Lifecycle.update]
```

## 모듈: 라이프사이클

렌더링과 업데이트를 중단 가능한 사전 훅과 시간을 측정하는 사후 훅으로 감쌉니다. `Lifecycle`은 내부 파기 흐름도 구현하지만 QUI는 이를 노출하지 않습니다.

```mermaid
graph TB
    subgraph Lifecycle
        A[render] --> A1[before_render] --> A2[렌더링 실행] --> A3[rendered 경과 초]
        B[update] --> B0[0 ms 지연으로 타이머 재설정] --> B1[before_update] --> B2[업데이트 실행] --> B3[updated 경과 초]
        C[destroy] --> C1[before_destroy] --> C2[파기 실행] --> C3[destroyed 경과 초]
    end
```

## 모듈: 리스너

IntersectionObserver를 사용해 이미지와 SVG가 뷰포트에 들어올 때까지 로딩을 늦춥니다. QuickUI는 더 이상 레거시 렌더링 효과나 로딩 마스크용 스타일을 주입하지 않습니다.

```mermaid
graph TB
    subgraph LazyloadListener
        A[img lazyload] --> B{뷰포트 안}
        B --> C[check200]
        C -->|성공| D[src 설정]
        C -->|실패| E[기본 404 이미지]
    end
    subgraph SVGListener
        F[temp-svg src] --> G{뷰포트 안}
        G --> H[SVG 텍스트 가져오기]
        H -->|성공| I[id class onclick을 유지한 svg 노드로 교체]
        H -->|실패| J[내용을 ☒로 설정]
    end
```

## 모듈: 전역 유틸리티

```mermaid
graph LR
    subgraph window
        A[window.QUI] --> A1[QUI 클래스]
        B[window.$] --> B1[getElement]
        C[window._] --> C1[createElement]
    end
    B1 --> D[getElementById / querySelector]
    C1 --> E["tag#id.class 파싱 / 속성 / 자식"]
```

## 데이터 흐름

```mermaid
sequenceDiagram
    participant U as 사용자 코드
    participant Q as QUI
    participant L as Lifecycle
    participant V as vDOM
    participant D as 실제 DOM
    U->>Q: new QUI(options)
    opt 초기화 전에 lang() 호출
        U->>Q: lang("xx")
        Q->>Q: 로케일을 큐에 저장하고 사전 로드 후 적용
    end
    Q->>L: render
    L->>Q: 템플릿 가져오기, 바인딩 색인, 모든 블록 렌더링
    Q->>V: 구조 블록 템플릿 확장
    V-->>Q: 확장된 템플릿 트리
    Q->>D: requestAnimationFrame에서 적용
    U->>Q: app.data.x = y
    Q->>L: x 기록 및 업데이트 예약
    L->>Q: x로 색인된 블록 선택
    opt 영향받는 구조 블록에 새 노드가 필요
        Q->>V: 영향받는 템플릿 확장
        V-->>Q: 확장된 템플릿 트리
    end
    Q->>D: 선택된 업데이트를 requestAnimationFrame에서 적용
```

## 상태 머신

```mermaid
stateDiagram-v2
    [*] --> Initializing: new QUI
    Initializing --> Rendering: i18n과 데이터 준비 완료
    Rendering --> Idle: rendered
    Rendering --> Idle: before_render가 false 반환
    Idle --> Debouncing: 데이터 변경
    Debouncing --> Debouncing: 타이머 실행 전 변경
    Debouncing --> Updating: 타이머 실행
    Updating --> Idle: updated
    Updating --> Idle: before_update가 false 반환
```

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
