# 반복 렌더링

이 페이지는 `:for`가 배열과 객체를 어떻게 펼치는지, 반복 안에서 어떤 변수에 접근할 수 있는지 설명합니다.

## 배열

```demo
<ul id="app">
  <li :for="item in items">{{ item }}</li>
  <li :for="(item, index) in items">{{ index }}. {{ item }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { items: ["A", "B", "C"] } });
</script>
```

| 문법 | 변수 |
|---|---|
| `item in list` | `item`은 요소입니다 |
| `(item, index) in list` | 0부터 시작하는 `index`가 추가됩니다 |

## 객체

```demo
<ul id="app">
  <li :for="(key, value) in user">{{ key }}: {{ value }}</li>
</ul>

<script>
  const app = new QUI({ id: "app", data: { user: { name: "Pardn", role: "Developer" } } });
</script>
```

첫 번째 변수는 키, 두 번째 변수는 값입니다. 변수가 하나뿐이면 키만 얻습니다.

## 소스 타입

| 소스의 값 | 결과 |
|---|---|
| 배열 | 요소마다 하나씩 복제됩니다 |
| 객체 | 키마다 하나씩 복제됩니다 |
| 문자열, `null`, 없는 값, 그 밖의 값 | 아무것도 렌더링되지 않습니다. 다른 `:for`나 `:if` 안에 중첩된 `:for`도 마찬가지입니다 |

`:for`와 같은 요소에 둔 `:path`는 `[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element`를 출력하고 `:path`는 무시됩니다. `<temp :path>`를 반복되는 요소 안쪽에 두십시오. [블록 삽입](/ko/block-insertion)을 참조하십시오.

## 스코프

| 접근 가능 | 설명 |
|---|---|
| 반복 변수 | `item`, `index`(또는 `key`, `value`) |
| 소스 컬렉션 | 루트 data에서 같은 이름으로 읽습니다. 예: `items` |
| 루트 data | 반복 스코프에 일치하는 것이 없으면 `app.data`에서 조회합니다 |
| 바깥 반복 변수 | 중첩 반복의 안쪽에서는 바깥 항목과 인덱스를 읽을 수 있습니다. 이름이 겹치면 안쪽 변수가 우선하며, 바깥 변수는 루트 data보다 우선합니다 |

```demo
<div id="app">
  <div :for="(group, g) in groups">
    <h3>{{ group.name }}</h3>
    <p :for="(member, m) in group.members">{{ g }}-{{ m }} {{ group.name }}: {{ member }}</p>
  </div>
</div>

<script>
  const app = new QUI({
    id: "app",
    data: {
      groups: [
        { name: "Frontend", members: ["Pardn", "Chiu"] },
        { name: "Backend", members: ["Ching-Wei"] },
      ],
    },
  });
</script>
```

안쪽 소스 경로 `group.members`와 안쪽 요소의 `{{ group.name }}` / `{{ g }}`는 모두 바깥 반복 변수를 사용합니다.

## 항목 키 `:key`

`:key`는 각 항목에 식별자를 부여합니다. 업데이트 시 키와 내용이 바뀌지 않은 항목은 기존 DOM 노드를 유지하고, 새 항목이나 바뀐 항목만 다시 렌더링됩니다.

```demo
<ul id="app">
  <li :for="user in users" :key="user.id">{{ user.name }}</li>
</ul>

<script>
  let first = null;
  const app = new QUI({
    id: "app",
    data: { users: [{ id: 1, name: "Pardn" }, { id: 2, name: "Chiu" }] },
    when: {
      rendered: () => {
        first = document.querySelector("#app li");
        app.data.users = [{ id: 0, name: "New" }, ...app.data.users];
      },
      updated: () => {
        console.log("reused:", document.querySelectorAll("#app li")[1] === first);
      },
    },
  });
</script>
```

| 규칙 | 설명 |
|---|---|
| 값 | 반복 변수에서 읽는 경로입니다. 예: `user.id`. 루트 data는 참조하지 않습니다 |
| `:key` 없음 | 인덱스가 키가 되므로 항목을 삽입하거나 제거하면 그 뒤의 모든 항목이 다시 렌더링됩니다 |
| 값이 없음 | `[Not found] :key: "user.id" not found in item, using it as plain text`를 출력하고 원래 표현식을 키로 사용합니다 |
| 중복 키 | 나타난 순서로 구분합니다. 아무것도 보고하지 않습니다 |
| 출력 | `:key`는 요소에 속성으로 기록되지 않습니다 |
| 인덱스 변수 | `(item, index)`를 쓰면 인덱스가 바뀐 항목은 다시 렌더링됩니다 |
| 그 밖의 data | 항목 템플릿이 소스 이외의 루트 data(`{{ title }}` 등)를 읽으면 그 data를 바꿀 때 모든 항목이 다시 렌더링됩니다 |
| 중첩 반복 | `:key`는 가장 바깥의 `:for`만 사용합니다. 다른 `:for`나 `:if` 안의 `:for`는 부모와 함께 다시 렌더링됩니다 |

## 렌더링 결과

최상위 `:for`는 각각 `<!--:for-->`와 `<!--/:for-->` 두 주석 노드 사이에 렌더링되므로, 부모 요소의 `childNodes`와 `firstChild`도 이 주석을 반환합니다. `fragment()`는 주석을 건너뜁니다.
