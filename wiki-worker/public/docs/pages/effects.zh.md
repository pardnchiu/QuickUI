# 渲染效果

本頁記錄內建渲染效果的移除，並說明如何以自己的 CSS 達成相同效果。

## 已移除

移除於 v1.0.0；v0.6.22 是最後內建效果的版本。QuickUI 不再向頁面注入任何 `<style>`，也不再處理渲染效果。下列寫法都不再有作用：

| 已移除 | 目前行為 |
|---|---|
| 根元素的 `effect="fade-in"`／`effect="expand"` | 屬性留在元素上；不會加上 `show` class，也不會設定 `min-height` |
| 根元素的 `mask` 載入遮罩 | 屬性留在元素上；不會繪製覆蓋層 |
| 根元素的 `animation="fade-in"`／`animation="expand"` | 不處理；屬性留在元素上 |
| `:animation="fade-in"`／`:animation="expand"` | 視為一般 [樣式綁定](/zh/style-binding)，寫入 `style.animation` |
| `<img :lazyload>` 上的 `:effect="circle"` | 不再用來選擇載入圖示，見 [圖片延遲載入](/zh/lazyload) |

完整的已移除寫法見 [淘汰計畫](/zh/deprecations)。

## 改用自己的 CSS

在樣式表寫好轉場，並於 `rendered` 鉤子加上 class：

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

展開與骨架效果也用相同做法：以 CSS 設定初始狀態，在 `when.rendered` 中切換，見 [生命週期](/zh/lifecycle)。
