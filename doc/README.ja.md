最終更新：2026-12-06

> [!NOTE]
> この README は [SKILL](https://github.com/agenvoy/skill-readme-generate) によって生成されました。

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
<a href="../README.md">English</a> · <a href="./README.zh.md">繁體中文</a> · <strong>日本語</strong> · <a href="./README.ko.md">한국어</a> · <a href="https://quickui.pardn.io/ja/">ドキュメント</a>
</p>

***

> ブロック単位のレンダリング、プレーンな HTML テンプレートでのデータバインディング、実行時 i18n を備えたバニラ JavaScript フレームワーク

> [!NOTE]
> QuickUI は 2024 年に [PDRenderKit](https://github.com/pardnio/RenderJS)（現在の [RenderJS](https://renderjs.pardn.io/)）から独立し、その軽量フロントエンドフレームワークの考え方を受け継いで、最初は仮想 DOM で書き直されました。v1.0.0 以降は個々のバインディングブロックを更新する方式でレンダリングしています。

## 目次

- [機能](#機能)
- [アーキテクチャ](#アーキテクチャ)
- [ライセンス](#ライセンス)
- [Author](#author)

## 機能

> `npm i @pardnchiu/quickui` · [ドキュメント](./doc.ja.md)

- **依存ゼロ、ビルド不要** — ブラウザーのネイティブ API だけを使い、script タグ 1 つで既存のページに QuickUI を追加できます。
- **宣言的な HTML テンプレート** — 埋め込み、ループ、条件分岐、双方向バインディング、イベントバインディングを HTML 属性に直接書くため、テンプレートがそのままページになります。
- **バッチ化された Proxy リアクティビティ** — 深いデータ変更でも影響を受けるバインディングブロックだけを再計算し、次のアニメーションフレームで変更を適用します。
- **実行時の i18n 切り替え** — ロケールにはインラインのオブジェクトと JSON ファイルの URL のどちらも指定でき、言語を 1 回切り替えるだけでテキストと属性の両方が再レンダリングされます。
- **画像の遅延読み込みと SVG インライン化を内蔵** — IntersectionObserver で画像の読み込みを遅らせ、外部 SVG がビューポートに入るとスタイルを適用できるノードとしてインライン化します。

## アーキテクチャ

> [アーキテクチャ全体](./architecture.ja.md)

```mermaid
graph TB
    A[HTML テンプレート / render 関数] --> B[バインディングブロックと依存インデックス]
    D[Proxy リアクティブデータ] --> C[部分更新]
    E[i18n ロケールデータ] --> D
    B --> C
    G[ライフサイクル] -.-> C
    C -->|requestAnimationFrame| F[実際の DOM]
    F --> H[画像の遅延読み込み / SVG インライン化]
```

## ライセンス

このプロジェクトは [MIT LICENSE](../LICENSE) のもとで公開されています。

## Author

Just [open an issue](https://github.com/pardnchiu/QuickUI/issues/new) to share an idea.

<a href="https://github.com/pardnchiu/QuickUI/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pardnchiu/QuickUI&cache_bust=2026-11-29" alt="QuickUI contributors" />
</a>

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
