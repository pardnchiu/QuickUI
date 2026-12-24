# QuickUI - アーキテクチャ

最終更新：2026-12-06

> [README](./README.ja.md) に戻る

## 概要

```mermaid
graph TB
    A["既存の DOM または render 短縮記法"] --> S[":path を取り込みバインディングをスキャン"]
    S --> I["トップレベルキーでブロックをインデックス化"]
    P["Proxy データとロケール"] --> L["スケジュールし変更キーを収集"]
    L --> Q["バインディングを選択し更新を計画"]
    I --> Q
    Q -->|for / if| V["vDOM がブロックテンプレートを展開"]
    Q -->|text / attr| J["アニメーションフレームで適用"]
    V --> J
    J --> D["実際の DOM"]
    D --> O["画像の遅延読み込みと SVG インライン化"]
```

## モジュール：テンプレートパーサー（htmlParser）

`render` が返す短縮記法の文字列（`tag#id.class(attr)[children]`）を `DocumentFragment` にパースします。QUI はバインディングブロックをスキャンする前にこれをマウントします。

```mermaid
graph LR
    subgraph htmlParser
        A[短縮記法の文字列] --> B[タグ / id / class をパース]
        B --> C[属性をパース]
        C --> D[子を再帰的にパース]
        D --> E[DocumentFragment]
    end
    E --> F[QUI バインディングスキャン]
```

## モジュール：vDOM

`vDOM` は、選択された構造ブロックを複製したテンプレートノードとデータスナップショットから展開します。QUI はその結果から実際のノードを構築します。

```mermaid
graph TB
    A["テンプレートを複製しループスコープを適用"] --> B[updateChildren]
    B --> C[":for を展開し :if を解決"]
    C --> D[":path で外部 HTML を取得"]
    D --> E[":for と :if を再実行"]
    E --> F["テキスト埋め込みと i18n を解決"]
    F --> G["QUI がノードを構築しバインディングを適用"]
```

## モジュール：QUI コア

QUI は `for`、`if`、`text`、`attr` ブロックをトップレベルのデータキーでインデックス化します。コメントアンカーが構造ブロックを示します。ループは `:key`（または配列のインデックスやオブジェクトのキー）で照合し、項目のスナップショットが一致したままで他のテンプレート依存が変わっていない場合はノードを再利用します。条件ブロックはレンダリング済みのノードを置き換え、テキストと属性はその場で更新されます。レンダリングに失敗したブロックは `[Internal]` をログに出力し、他のブロックは引き続きレンダリングされます。エラーとログは `[Label] target: reason` 形式で `console.*` から直接出力されます。

```mermaid
graph TB
    A["ルートと子をスキャン"] --> B["ブロックと依存を登録"]
    B --> C[updateVdom]
    K["変更キーまたは全体レンダリング"] --> C
    C --> D["ループキーを照合しスナップショットを比較"]
    C --> E["影響を受ける条件分岐をレンダリング"]
    C --> F["変更されたテキストと属性を解決"]
    D --> J[requestAnimationFrame]
    E --> J
    F --> J
    J --> R["ノードを再利用・移動・置換・更新"]
```

## モジュール：リアクティブデータ

`createReactiveObject` はデータを再帰的な Proxy でラップし、変更されたパスを通知して更新をトリガーします。

```mermaid
graph LR
    subgraph createReactiveObject
        A[get] -->|値がオブジェクト| B[再帰的に Proxy でラップ]
        C[set] -->|新旧の値が異なる| D[callback]
    end
    D --> K["トップレベルのデータキーを記録"] --> E[Lifecycle.update]
```

## モジュール：ライフサイクル

レンダリングと更新を、中止可能な前処理フックと計測付きの後処理フックで包みます。`Lifecycle` は内部的な破棄フローも実装していますが、QUI はそれを公開していません。

```mermaid
graph TB
    subgraph Lifecycle
        A[render] --> A1[before_render] --> A2[レンダリング実行] --> A3[rendered 経過秒数]
        B[update] --> B0[0 ms 遅延でタイマーをリセット] --> B1[before_update] --> B2[更新実行] --> B3[updated 経過秒数]
        C[destroy] --> C1[before_destroy] --> C2[破棄実行] --> C3[destroyed 経過秒数]
    end
```

## モジュール：リスナー

IntersectionObserver を使い、画像と SVG がビューポートに入るまで読み込みを遅らせます。QuickUI は旧来のレンダリングエフェクトやローディングマスク用のスタイルを注入しなくなりました。

```mermaid
graph TB
    subgraph LazyloadListener
        A[img lazyload] --> B{ビューポート内}
        B --> C[check200]
        C -->|成功| D[src を設定]
        C -->|失敗| E[デフォルト 404 画像]
    end
    subgraph SVGListener
        F[temp-svg src] --> G{ビューポート内}
        G --> H[SVG テキストを取得]
        H -->|成功| I[id class onclick を保持して svg ノードに置換]
        H -->|失敗| J[内容を ☒ に設定]
    end
```

## モジュール：グローバルユーティリティ

```mermaid
graph LR
    subgraph window
        A[window.QUI] --> A1[QUI クラス]
        B[window.$] --> B1[getElement]
        C[window._] --> C1[createElement]
    end
    B1 --> D[getElementById / querySelector]
    C1 --> E["tag#id.class のパース / 属性 / 子"]
```

## データフロー

```mermaid
sequenceDiagram
    participant U as ユーザーコード
    participant Q as QUI
    participant L as Lifecycle
    participant V as vDOM
    participant D as 実際の DOM
    U->>Q: new QUI(options)
    opt 初期化前に lang() を呼び出し
        U->>Q: lang("xx")
        Q->>Q: ロケールをキューに入れ、辞書の読み込み後に適用
    end
    Q->>L: render
    L->>Q: テンプレートを取り込み、バインディングをインデックス化し、全ブロックをレンダリング
    Q->>V: 構造ブロックのテンプレートを展開
    V-->>Q: 展開済みテンプレートツリー
    Q->>D: requestAnimationFrame で適用
    U->>Q: app.data.x = y
    Q->>L: x を記録し更新をスケジュール
    L->>Q: x でインデックス化されたブロックを選択
    opt 影響を受ける構造ブロックに新しいノードが必要
        Q->>V: 影響を受けるテンプレートを展開
        V-->>Q: 展開済みテンプレートツリー
    end
    Q->>D: 選択した更新を requestAnimationFrame で適用
```

## ステートマシン

```mermaid
stateDiagram-v2
    [*] --> Initializing: new QUI
    Initializing --> Rendering: i18n とデータの準備完了
    Rendering --> Idle: rendered
    Rendering --> Idle: before_render が false を返す
    Idle --> Debouncing: データ変更
    Debouncing --> Debouncing: タイマー発火前の変更
    Debouncing --> Updating: タイマー発火
    Updating --> Idle: updated
    Updating --> Idle: before_update が false を返す
```

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
