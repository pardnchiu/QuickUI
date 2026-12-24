# 이벤트 바인딩

이 페이지는 `@event`로 DOM 이벤트를 `event` 옵션의 핸들러에 연결해 이벤트 처리를 하는 방법을 설명합니다.

## 문법

```demo
<div id="app">
  <button @click="save">Save</button>
  <input type="text" @input="typing" />
</div>

<script>
  const app = new QUI({
    id: "app",
    data: { text: "" },
    event: {
      save: (e) => console.log("saved", app.data.text),
      typing: (e) => {
        app.data.text = e.target.value;
      },
    },
  });
</script>
```

| 접두사 | 예시 | 설명 |
|---|---|---|
| `@` | `@click` | 표준 형식 |
| `qe-` | `qe-click` | 동등한 형식 |

`@click="save"`는 `element.onclick = app.event.save`가 되며, 그 후 `@click` 속성은 제거됩니다.

## 규칙

| 규칙 | 설명 |
|---|---|
| 이벤트 이름 | 요소에 대응하는 `on*` 속성이 있는 네이티브 이벤트(`click`, `input`, `change`, `submit`, `keyup` 등)여야 합니다. 커스텀 이벤트는 실행되지 않습니다 |
| 핸들러 인수 | `Event`만 전달됩니다. `function` 선언을 쓰면 `this`는 요소입니다 |
| 이벤트당 핸들러 하나 | 속성으로 할당되므로 한 요소는 이벤트마다 핸들러를 하나만 유지합니다 |
| 이름 조회 | 값은 먼저 데이터 경로로 조회되고 그 결과가 핸들러 이름으로 쓰입니다. 없으면 값 자체가 이름입니다 |
| 알 수 없는 이름 | `undefined`가 할당됩니다. 클릭해도 아무 일도 일어나지 않으며 오류도 발생하지 않습니다 |
| `:@click` | 지원하지 않습니다. 속성은 제거되고 아무것도 바인딩되지 않습니다 |

## 반복 안에서 항목 가져오기

핸들러는 `:for` 항목을 받지 않으므로 식별자를 `data-*` 속성에 넣으십시오.

```demo
<ul id="app">
  <li :for="user in users">
    <button :data-id="user.id" @click="remove">Remove {{ user.id }}</button>
  </li>
</ul>

<script>
  const app = new QUI({
    id: "app",
    data: { users: [{ id: 1 }, { id: 2 }] },
    event: {
      remove: (e) => {
        const id = +e.target.dataset.id;
        app.data.users = app.data.users.filter((u) => u.id !== id);
      },
    },
  });
</script>
```

## QuickUI 밖에서 핸들러 사용

`app.event`는 원래의 함수 맵을 유지하므로 직접 만든 요소에 핸들러를 할당할 수 있습니다.

```javascript
const button = document.createElement("button");
button.onclick = app.event.save;
app.element.append(button);
```
