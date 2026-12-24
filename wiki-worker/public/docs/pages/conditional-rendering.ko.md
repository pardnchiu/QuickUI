# 조건부 렌더링

이 페이지는 `:if`, `:else-if`, `:else` 작성법, 사용할 수 있는 비교 연산자, 조건이 평가되는 방식을 설명합니다.

## 기본 사용법

```demo
<div id="app">
  <p :if="status == active">Active</p>
  <p :else-if="status == pending">Pending</p>
  <p :else>Disabled</p>
</div>

<script>
  const app = new QUI({ id: "app", data: { status: "active" } });
</script>
```

| 디렉티브 | 설명 |
|---|---|
| `:if` | 조건 그룹을 시작합니다 |
| `:else-if` / `:elif` | 같은 단계에서 이전 조건 요소 바로 뒤에 와야 합니다 |
| `:else` | 앞의 조건이 모두 성립하지 않을 때 표시됩니다 |

조건이 성립하는 첫 번째 요소만 남습니다. 아무것도 성립하지 않고 `:else`도 없으면 그룹 전체가 제거됩니다. 앞에 `:if`가 없는 `:else-if`나 `:else`는 일반 요소로 취급되어 항상 표시됩니다.

## 비교 연산자

| 연산자 | 비교 방식 | 예시 |
|---|---|---|
| 없음 | 값의 참/거짓 | `:if="isLogin"` |
| `==` / `===` | 문자열로 변환한 뒤 같음 | `:if="status == active"` |
| `!=` / `!==` | 문자열로 변환한 뒤 같지 않음 | `:if="status != disabled"` |
| `>` / `<` | 숫자 비교 | `:if="count > 0"` |
| `>=` / `<=` | 숫자 비교 | `:if="count <= 100"` |

## 특수 비교 값

| 값 | `==`가 성립하는 경우 | `!=`가 성립하는 경우 |
|---|---|---|
| `null` | 값이 `null`이거나 없음 | 값이 존재함 |
| `true` | 값이 참 값 | 값이 거짓 값 |
| `false` | 값이 거짓 값 | 값이 참 값 |
| `empty` | 값이 빈 문자열, `null`이거나 없음 | 값이 비어 있지 않음 |

## 평가 규칙

| 규칙 | 설명 |
|---|---|
| 우변 | 항상 리터럴이며 data에서 조회하지 않습니다. `count > max`는 `"max"`와 비교되고, 이는 `0`이 됩니다 |
| 부정 | `!flag`는 지원하지 않습니다. `flag == false`로 작성하십시오 |
| 복합 조건 | `&&`와 `||`는 지원하지 않습니다. 요소를 중첩하거나 data에서 불리언을 미리 계산하십시오 |
| `:for`와 함께 사용 | `:for`가 먼저 펼쳐진 뒤 각 항목이 개별적으로 `:if`를 평가하므로 항목 변수를 사용할 수 있습니다 |
| `0`과 `false` | 빈 값으로 취급하지 않습니다. `0`은 `"0"`으로 비교되므로 `:if="index == 0"`은 첫 번째 항목에서 성립하고, `0`에 대해 `== empty`는 성립하지 않습니다 |
| `:path`와 함께 사용 | `:if`, `:else-if`, `:elif`, `:else`와 같은 요소에 둔 `:path`는 `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element`를 출력하고 무시됩니다. `<temp :path>`를 안쪽에 두십시오. [블록 삽입](/ko/block-insertion)을 참조하십시오 |

```demo
<ul id="app">
  <li :for="user in users" :if="user.active == true">{{ user.name }}</li>
</ul>

<script>
  const app = new QUI({
    id: "app",
    data: {
      users: [
        { name: "Pardn", active: true },
        { name: "Chiu", active: false },
      ],
    },
  });
</script>
```

## 렌더링 결과

최상위 조건 그룹은 각각 `<!--:if-->`와 `<!--/:if-->` 두 주석 노드 사이에 렌더링되므로, 부모 요소의 `childNodes`와 `firstChild`도 이 주석을 반환합니다. `fragment()`는 주석을 건너뜁니다.
