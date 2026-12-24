# はじめに

このページでは、QuickUI のインストール方法と、最初のデータオブジェクトをページにバインドする方法を説明します。

## 前提条件

| 項目 | 要件 |
|---|---|
| ブラウザー | ES2022、`Proxy`、`IntersectionObserver`、`structuredClone` に対応していること |
| HTTP サーバー | 外部の `i18n` ファイルや `<temp :path>` を使う場合に必要です。`file://` では `fetch` が失敗します |
| Node.js | ソースからビルドする場合にのみ必要です |

## インストール

### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@latest/dist/QuickUI.js"></script>
```

スクリプトを読み込むと、`QUI`、`_`、`$` の 3 つのグローバルが登録されます。[グローバルヘルパー](/ja/global-helpers) を参照してください。

### npm

```bash
npm i @pardnchiu/quickui
```

### ESM

```javascript
import { QUI } from "@pardnchiu/quickui";
```

`package.json` の `module` は `dist/QuickUI.esm.js` を指しているため、バンドラーはパッケージ名だけの指定を ESM ビルドに解決します。ESM ビルドは CDN ビルドと同じコードの末尾で `window.QUI` を export したものなので、import してもグローバルは登録されます。

### ソースから

```bash
git clone https://github.com/pardnchiu/QuickUI.git
cd QuickUI
npm install
npm run build:once
```

`build:once` は `tsc` を実行して `src/` を `src/QuickUI.debug.js` にまとめ、その後 terser が `dist/QuickUI.js` と `dist/QuickUI.esm.js` を生成します。

## 最初のアプリ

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

`id` は既存の要素を指し、その内容がテンプレートになります。後から `app.data.title` を変更すると、次のアニメーションフレームでバインドされたテキストが更新されます。

## 次のステップ

| 目的 | ページ |
|---|---|
| テンプレート構文を学ぶ | [テキストバインディング](/ja/text-binding)、[条件付きレンダリング](/ja/conditional-rendering)、[ループレンダリング](/ja/loop-rendering) |
| ユーザー入力を扱う | [イベントバインディング](/ja/event-binding)、[双方向バインディング](/ja/two-way-binding) |
| すべてのオプションを調べる | [コンストラクタオプション](/ja/constructor-options) |
