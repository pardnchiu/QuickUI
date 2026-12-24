# アーキテクチャ

このページでは、QuickUI のモジュールがどのように階層化され、それぞれがソースのどこにあるかを 1 枚の概要図で示し、あわせて類似ライブラリとの関係を説明します。

## システム概要

```mermaid
graph TB
    T["Template: element referenced by id / render()"] --> S["Load :path, scan for / if / text / attr blocks"]
    S --> X["Index blocks by top-level data key"]
    D["data (Proxy) / lang()"] -->|"set records the changed key"| L["Lifecycle: schedule update"]
    L --> Q["Select blocks indexed by changed keys"]
    X --> Q
    Q -->|"for / if"| V["vDOM: expand block template"]
    Q -->|"text / attr"| R
    V -->|"requestAnimationFrame"| R["Real DOM"]
    R --> O["Listeners: lazyload / temp-svg"]
```

## レイヤー

| レイヤー | ソース | 役割 |
|---|---|---|
| エントリー | `src/model`（`QUI.ts`） | インスタンスの生成、i18n の読み込み、リアクティブデータのラップ、テンプレートを走査してトップレベルのデータキーごとにインデックスされたバインディングブロックを作成、ブロック更新の適用、属性バインディングとイベントバインディングの処理を行います |
| 仮想 DOM | `src/model`（`vDOM.ts`） | `:for` / `:if` ブロックのテンプレートを展開します。要素を `tag` / `props` / `children` / `data` に変換し、`:for`、`:if`、`:path` を展開して `{{ }}` を置換します。差分比較（diff）は行いません |
| ライフサイクル | `src/model`（`Lifecycle.ts`） | 初回レンダリングと更新のタイミングをラップし、`when` フックを実行し、同じタスク内の書き込みを 1 回の更新にまとめます（debounce 0） |
| ユーティリティ | `src/function` | `createReactiveObject`、`htmlParser`、`createElement`、`getElement`、`calc`、`dateFormat` など |
| リスナー | `src/listener` | `IntersectionObserver` による画像の遅延読み込みと SVG のインライン化 |
| 共通定数 | `src/*.ts` | 正規表現、ディレクティブ名、エラーメッセージ、lazyload のプレースホルダー画像 |

`tsc` は `tsconfig.json` の `outFile` 設定により、すべてのファイルを 1 つのスクリプト `src/QuickUI.debug.js` に連結します。モジュールの import はありません。公開名はグローバルオブジェクトに `window.QUI`、`window._`、`window.$` として登録されます。

## 横断的な原則

| 原則 | 実装 |
|---|---|
| 依存ゼロ | ブラウザーのネイティブ API（`Proxy`、`fetch`、`IntersectionObserver`、`requestAnimationFrame`）のみを使用します |
| テンプレートが DOM そのもの | テンプレートはページ上の通常の HTML で、コンパイル工程はありません。`:for` / `:if` の外にある要素はその場に残り、バインドされたテキストと属性だけが変わります |
| ブロック単位の更新 | 変更されたトップレベルのデータキーを参照するブロックだけを再計算します。`:for` / `:if` ブロックはコメントノードで目印が付けられ、複製したテンプレートから再展開されます |
| データのスナップショット | 更新のたびに `:for` / `:if` ブロック用に `JSON.parse(JSON.stringify(data))` でスナップショットを取るため、関数、`Date` オブジェクト、`undefined` はブロックに届きません |
| 書き込みのバッチ化 | 1 回の更新で発生したブロックの変更は、すべて `requestAnimationFrame` 内でまとめて適用されます |
| エラーの隔離 | レンダリングに失敗したブロックは `[Internal] QUI: failed to render <kind> block` を出力し、他のブロックはそのままレンダリングされます |
| メッセージ | エラーとログは英語で、`[label] target: reason` の形式（例：`[Not found] :key: "id" not found in item, using it as plain text`）で `console.*` から直接出力されます |

### 類似ライブラリとの関係

| ライブラリ | 公式の位置づけ | QuickUI との関係 |
|---|---|---|
| htmx | 属性を通じて HTML から AJAX、CSS Transitions、WebSockets、Server Sent Events を使えるようにする | どちらも script タグ 1 つで読み込み、HTML 属性で動作します。htmx はサーバーが返した HTML を差し替えますが、QuickUI は JavaScript の `data` オブジェクトからクライアント側でレンダリングします |
| Vue.js | The Progressive JavaScript Framework | QuickUI の属性の書き方（`:if`、`:for`、`:model`、`@click`）は Vue のテンプレートによく似ています。QuickUI にはコンポーネントシステムがなく、ページ自身の HTML を唯一のテンプレートとして使います |
| Preact | コンポーネントと仮想 DOM を備えた、React の高速な 3kB 代替 | Preact は UI をコンポーネントとして記述し仮想 DOM の差分を取りますが、QuickUI は差分を取らず、通常の HTML 内にあるバインディングブロックを更新し、`:for` の項目は `:key` で照合します |
| Alpine.js | マークアップに直接振る舞いを組み込むための、頑丈で最小限のフレームワーク | どちらもマークアップに振る舞いを書き、ビルド工程を必要としません。QuickUI は変更されたデータに依存するバインディングブロックだけを更新し、実行時 i18n、画像の遅延読み込み、SVG インライン化を備えています |

## 関連資料

- レンダリングの流れの詳細：[レンダリングパイプライン](/ja/rendering-pipeline)
- 変更検知：[リアクティブデータ](/ja/reactive-data)
- モジュールごとの図：[doc/architecture.md](https://github.com/pardnchiu/QuickUI/blob/main/doc/architecture.md)
