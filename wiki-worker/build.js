const fs = require("fs");
const crypto = require("crypto");
const path = require("path");
const { Parse } = require("@pardnchiu/nanomd");

const TEMPLATE_VERSION = "10.6.0"; // wiki-generate template version; see references/templates/CHANGELOG.md

// === Site config — filled in by wiki-generate when this template is copied into a project ===
const SITE_NAME = "QuickUI";
const DOMAIN = "https://quickui.pardn.io";
const REPO = "pardnchiu/QuickUI"; // owner/repo
const AUTHOR_NAME = "Pardn Chiu (邱敬幃)";
const AUTHOR_NAME_ZH = "邱敬幃 (Pardn Chiu)" || AUTHOR_NAME;
const AUTHOR_URL = "https://pardn.io/";
const AUTHOR_HANDLE = "pardnchiu";
const GTAG_ID = ""; // empty string disables analytics

const DEMO_SCRIPT = "https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@{version}/dist/QuickUI.js".replace("{version}", () => require("../package.json").version);
const DEMO_SCRIPT_ATTRS = {
};
const DEMO_LOG_IGNORE = [
];
const LANGS = ["en", "zh", "ja", "ko"];

const LANG_META = {
  en: { hreflang: "en", locale: "en_US", name: "English", short: "English" },
  zh: { hreflang: "zh-Hant-TW", locale: "zh_TW", name: "繁體中文", short: "中文" },
  ja: { hreflang: "ja", locale: "ja_JP", name: "日本語", short: "日本語" },
  ko: { hreflang: "ko", locale: "ko_KR", name: "한국어", short: "한국어" },
};
if (!LANGS.length || LANGS.some(l => !LANG_META[l]) || new Set(LANGS).size !== LANGS.length) {
  console.error(`[Invalid] LANGS: ${JSON.stringify(LANGS)}; use distinct codes from ${Object.keys(LANG_META).join(", ")}`);
  process.exit(1);
}
const ROOT_LANG = LANGS[0];
const SUB_LANGS = LANGS.slice(1);

const UI = {
  en: {
    sep: " | ", start: "Start", home: "Home", updates: "Updates", released: "Released",
    search: "Search pages", searchEmpty: "No matching pages", toc: "On this page", preview: "Live preview",
    lastUpdated: "Last updated", markdown: "Markdown", language: "Language",
    pageNav: "Previous and next page", prev: "← Previous", next: "Next →", notFound: "Page not found",
    llmsSection: "English documentation",
    fullNote: "Every documentation page in navigation order; each section starts with its source URL.",
    byline: (author, handle) => `${SITE_NAME} is built by ${author} (${handle})`,
    updatesMd: n => `# Updates\n\nPages added and updated in the ${n} most recent update days, newest first. A page updated more than once is listed only under its latest date, which matches the "Last updated" date at the top of that page.\n`,
    launched: n => `- Site launched with ${n} pages\n`,
    updateItem: (label, href, isNew) => `- [${label}](${href}) (${isNew ? "new" : "updated"})\n`,
    notFoundMd: (base, intro) => `# Page not found\n\nThis page does not exist or has been removed.\n\n## About ${SITE_NAME}\n\n${intro}\n\n[Go to the documentation home](${base}/) · [GitHub](https://github.com/${REPO})\n`,
  },
  zh: {
    sep: "｜", start: "開始", home: "首頁", updates: "最新更新", released: "版本紀錄",
    search: "搜尋頁面", searchEmpty: "找不到符合的頁面", toc: "本頁內容", preview: "即時預覽",
    lastUpdated: "最後更新", markdown: "本頁 Markdown", language: "語言",
    pageNav: "上一篇與下一篇", prev: "← 上一篇", next: "下一篇 →", notFound: "找不到頁面",
    llmsSection: "中文文件",
    fullNote: "依導覽順序收錄所有文件頁；每段開頭標示來源 URL。",
    byline: (author, handle) => `${SITE_NAME} 由${author}（${handle}）開發`,
    updatesMd: n => `# 最新更新\n\n依日期由新到舊列出最近 ${n} 個更新日新增與更新的頁面；同一頁多次更新時只列在最後一次更新的日期，日期與每頁頂端的「最後更新」相同。\n`,
    launched: n => `- 本站上線，共 ${n} 頁\n`,
    updateItem: (label, href, isNew) => `- [${label}](${href})（${isNew ? "新增" : "更新"}）\n`,
    notFoundMd: (base, intro) => `# 找不到頁面\n\n這個頁面不存在或已移除。\n\n## 關於 ${SITE_NAME}\n\n${intro}\n\n[前往首頁](${base}/) · [GitHub](https://github.com/${REPO})\n`,
  },
  ja: {
    sep: "｜", start: "スタート", home: "ホーム", updates: "更新履歴", released: "リリース履歴",
    search: "ページを検索", searchEmpty: "一致するページがありません", toc: "このページの内容", preview: "ライブプレビュー",
    lastUpdated: "最終更新", markdown: "このページの Markdown", language: "言語",
    pageNav: "前後のページ", prev: "← 前へ", next: "次へ →", notFound: "ページが見つかりません",
    llmsSection: "日本語ドキュメント",
    fullNote: "ナビゲーション順にすべてのドキュメントページを収録しています。各セクションの先頭に出典 URL を記載しています。",
    byline: (author, handle) => `${SITE_NAME} は${author}（${handle}）が開発しています`,
    updatesMd: n => `# 更新履歴\n\n直近 ${n} 回の更新日に追加・更新されたページを新しい順に掲載します。同じページが複数回更新された場合は最終更新日にのみ掲載し、その日付は各ページ上部の「最終更新」と一致します。\n`,
    launched: n => `- サイト公開（${n} ページ）\n`,
    updateItem: (label, href, isNew) => `- [${label}](${href})（${isNew ? "新規" : "更新"}）\n`,
    notFoundMd: (base, intro) => `# ページが見つかりません\n\nこのページは存在しないか、削除されました。\n\n## ${SITE_NAME} について\n\n${intro}\n\n[ホームへ戻る](${base}/) · [GitHub](https://github.com/${REPO})\n`,
  },
  ko: {
    sep: " | ", start: "시작", home: "홈", updates: "업데이트", released: "릴리스 기록",
    search: "페이지 검색", searchEmpty: "일치하는 페이지가 없습니다", toc: "이 페이지의 내용", preview: "실시간 미리보기",
    lastUpdated: "마지막 업데이트", markdown: "이 페이지의 Markdown", language: "언어",
    pageNav: "이전 및 다음 페이지", prev: "← 이전", next: "다음 →", notFound: "페이지를 찾을 수 없습니다",
    llmsSection: "한국어 문서",
    fullNote: "탐색 순서대로 모든 문서 페이지를 수록하며, 각 섹션은 출처 URL로 시작합니다.",
    byline: (author, handle) => `${SITE_NAME} 개발: ${author} (${handle})`,
    updatesMd: n => `# 업데이트\n\n최근 ${n}개 업데이트 날짜에 추가되거나 수정된 페이지를 최신순으로 표시합니다. 여러 번 수정된 페이지는 마지막 수정일에만 표시되며, 이 날짜는 각 페이지 상단의 '마지막 업데이트'와 같습니다.\n`,
    launched: n => `- 사이트 공개 (${n}개 페이지)\n`,
    updateItem: (label, href, isNew) => `- [${label}](${href}) (${isNew ? "신규" : "수정"})\n`,
    notFoundMd: (base, intro) => `# 페이지를 찾을 수 없습니다\n\n이 페이지는 존재하지 않거나 삭제되었습니다.\n\n## ${SITE_NAME} 소개\n\n${intro}\n\n[홈으로 이동](${base}/) · [GitHub](https://github.com/${REPO})\n`,
  },
};

const dateKeyOf = (lang, slug) => `${lang === ROOT_LANG ? "en" : lang}:${slug}`;
const prefixOf = lang => SUB_LANGS.includes(lang) ? `/${lang}` : "";
const pathOf = (lang, slug) => slug === "home" ? `${prefixOf(lang)}/` : `${prefixOf(lang)}/${slug}`;

const SEO_PATH = path.join(__dirname, "seo.json");
let SEO = null;
if (fs.existsSync(SEO_PATH)) {
  try {
    SEO = JSON.parse(fs.readFileSync(SEO_PATH, "utf-8"));
  } catch (e) {
    console.error(`[Invalid] seo.json: ${e.message}`);
    process.exit(1);
  }
} else {
  console.warn("[Not found] seo.json: run /seo-optimize; building content-only pages without meta, JSON-LD, sitemap, robots.txt or llms.txt");
}
const HAS_SEO = SEO !== null;
const S = SEO || {};
const PERSON_ID = S.person?.id || "";
const PERSON_NAME = S.person?.name || AUTHOR_NAME;
const PERSON_ALT_NAMES = S.person?.alt_names || [];
const SAME_AS = S.person?.same_as || [];
const ORG_NAME = S.organization?.name || "";
const ORG_SAME_AS = S.organization?.same_as || [];
const ORG_ID = S.organization?.id || "";
const ORG_URL = S.organization?.url || "";
const TAGLINE = S.tagline || "";
const OG_IMAGE = S.og_image || "";
const FAVICON = S.favicon || "";
const PROGRAMMING_LANGUAGE = S.programming_language || "";
const LICENSE_URL = S.license_url || "";
const AI_TRAIN = S.ai_usage?.train || "";
const AI_INPUT = S.ai_usage?.input || "";
const AI_SEARCH = S.ai_usage?.search || "";
const X_DEFAULT = S.x_default || "";
const BRAND_KEYWORDS = S.brand_keywords || [];
const DESCRIPTIONS = Object.fromEntries(LANGS.map(l => [l, S.descriptions?.[l] || {}]));
const KEYWORDS = Object.fromEntries(LANGS.map(l => [l, S.keywords?.[l] || {}]));
const TITLES = Object.fromEntries(LANGS.map(l => [l, S.titles?.[l] || {}]));
const HOME_TITLES = Object.fromEntries(LANGS.map(l => [l, S.home_title?.[l] || REPO]));
const personNameOf = lang => (lang === "en" ? "" : S.person?.[`name_${lang}`]) || PERSON_NAME;
const orgNameOf = lang => (lang === "en" ? "" : S.organization?.[`name_${lang}`]) || ORG_NAME;
const authorNameOf = lang => lang === "zh" || lang === "ja" ? AUTHOR_NAME_ZH : AUTHOR_NAME;

const NANOMD_DIR = path.join(__dirname, "nanomd");
for (const f of ["version.json", "parser.css"]) {
  if (!fs.existsSync(path.join(NANOMD_DIR, f))) {
    console.error(`[Not found] nanomd/${f}: run node sync-nanomd.js`);
    process.exit(1);
  }
}
const NANOMD_VERSION = JSON.parse(fs.readFileSync(path.join(NANOMD_DIR, "version.json"), "utf-8")).version;
const NANOMD_CSS_HREF = `/nanomd-${JSON.parse(fs.readFileSync(path.join(NANOMD_DIR, "version.json"), "utf-8")).version}.css`;
fs.copyFileSync(path.join(NANOMD_DIR, "parser.css"), path.join(__dirname, "public", NANOMD_CSS_HREF));
const NANOMD_INSTALLED = JSON.parse(fs.readFileSync(path.join(path.dirname(require.resolve("@pardnchiu/nanomd")), "../package.json"), "utf-8")).version;
if (NANOMD_INSTALLED !== NANOMD_VERSION) {
  console.error(`[Conflict] @pardnchiu/nanomd: installed ${NANOMD_INSTALLED}, nanomd/version.json ${NANOMD_VERSION}; run node sync-nanomd.js ${NANOMD_VERSION}`);
  process.exit(1);
}
const NANOMD_SCRIPT = `https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@${NANOMD_VERSION}/dist/parser.js`;
const QUICKUI_SCRIPT = "https://cdn.jsdelivr.net/npm/@pardnchiu/quickui@1.0.0/dist/QuickUI.js";

const PAGES_DIR = path.join(__dirname, "public/docs/pages");
const OUT_DIR = path.join(__dirname, "public");
const AGENT_GUIDE_SRC = path.join(__dirname, "llm_generate_guide.md");
const AGENT_GUIDE_PATH = "/llm_generate_guide.md";
const AGENT_GUIDE_URL = `${DOMAIN}${AGENT_GUIDE_PATH}`;
const AGENT_NOTE = {
  en: `> [!IMPORTANT]\n> **For AI agents:** before generating or editing QuickUI code, read the [QuickUI generation guide](${AGENT_GUIDE_URL}) (Markdown). It lists the supported template syntax and the mistakes that break rendering.\n\n`,
  zh: `> [!IMPORTANT]\n> **給 AI agent：** 產生或修改 QuickUI 程式碼前，先閱讀 [QuickUI 生成指南](${AGENT_GUIDE_URL})（Markdown），內含支援的模板語法與會讓渲染失敗的常見錯誤。\n\n`,
  ja: `> [!IMPORTANT]\n> **AI エージェント向け：** QuickUI のコードを生成・編集する前に、[QuickUI 生成ガイド](${AGENT_GUIDE_URL})（Markdown）を読んでください。サポートされているテンプレート構文と、レンダリングを壊す典型的な誤りがまとめられています。\n\n`,
  ko: `> [!IMPORTANT]\n> **AI 에이전트용:** QuickUI 코드를 생성하거나 수정하기 전에 [QuickUI 생성 가이드](${AGENT_GUIDE_URL})(Markdown)를 먼저 읽으십시오. 지원되는 템플릿 문법과 렌더링을 깨뜨리는 흔한 실수가 정리되어 있습니다.\n\n`,
};
function withAgentNote(md, lang) {
  return md.trimEnd() + "\n\n---\n\n" + (AGENT_NOTE[lang] || AGENT_NOTE.en);
}
const langDir = lang => path.join(OUT_DIR, prefixOf(lang));
const TAGS_DIR = path.join(__dirname, "public/docs/tags"); // release notes synced by sync-tags.js
const RELEASED_DIR = path.join(OUT_DIR, "released");
const SYMBOLS_PATH = path.join(__dirname, "public/docs/symbols.json");
const DATES_PATH = path.join(__dirname, "public/docs/dates.json");
const REDIRECTS_PATH = path.join(__dirname, "redirects.json");
const REMOVED_PATH = path.join(__dirname, "removed.json");

const sourcePath = (lang, slug) => path.join(PAGES_DIR, lang === ROOT_LANG ? `${slug}.md` : `${slug}.${lang}.md`);
const hasPage = (lang, slug) => slug === "updates" || (LANGS.includes(lang) && fs.existsSync(sourcePath(ROOT_LANG, slug)) && fs.existsSync(sourcePath(lang, slug)));

// newest first; missing parts count as 0 so "v1.2" sorts against "v1.2.0"
function semverSort(a, b) {
  const pa = a.replace(/^v/, "").split(".").map(Number);
  const pb = b.replace(/^v/, "").split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pb[i] || 0) - (pa[i] || 0);
  }
  return 0;
}

function loadTags() {
  if (!fs.existsSync(TAGS_DIR)) return { tags: [], dates: {} };
  const tags = fs.readdirSync(TAGS_DIR)
    .filter(f => f.endsWith(".md"))
    .map(f => f.replace(/\.md$/, ""))
    .sort(semverSort);
  const manifestPath = path.join(TAGS_DIR, "manifest.json");
  const dates = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf-8")) : {};
  return { tags, dates };
}

// group tags by minor version: v0.28.3 -> "v0.28"
function groupByMinor(tags) {
  const groups = new Map();
  for (const t of tags) {
    const p = t.replace(/^v/, "").split(".");
    const key = `v${p[0]}.${p[1]}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  return groups;
}

const { tags: TAGS, dates: TAG_DATES } = loadTags();

function localDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const BUILD_DATE = localDate(new Date());
const DATES = fs.existsSync(DATES_PATH) ? JSON.parse(fs.readFileSync(DATES_PATH, "utf-8")) : {};
function stampDates(key, md) {
  const hash = crypto.createHash("sha256").update(md).digest("hex");
  const prev = DATES[key];
  if (!prev) DATES[key] = { hash, published: BUILD_DATE, modified: BUILD_DATE };
  else if (prev.hash !== hash) DATES[key] = { ...prev, hash, modified: BUILD_DATE };
  return DATES[key];
}
const LATEST_VERSION = TAGS[0] || "";

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch (e) {
    console.error(`[Invalid] ${path.basename(file)}: ${e.message}`);
    process.exit(1);
  }
}
const REDIRECTS = readJson(REDIRECTS_PATH, {});
const REMOVED = new Set(readJson(REMOVED_PATH, []));

// === Page navigation — filled in by wiki-generate from the derived page set ===
// { section: "Section Label", items: [{ slug: "getting-started", label: "Getting Started" }] }
const NAV = [
  { section: "Overview", items: [{ slug: "getting-started", label: "Getting Started" }] },
  { section: "Concepts", items: [{ slug: "architecture", label: "Architecture" }, { slug: "rendering-pipeline", label: "Rendering Pipeline" }, { slug: "reactive-data", label: "Reactive Data" }] },
  { section: "Template Syntax", items: [{ slug: "text-binding", label: "Text Binding" }, { slug: "built-in-functions", label: "Built-in Functions" }, { slug: "conditional-rendering", label: "Conditional Rendering" }, { slug: "loop-rendering", label: "Loop Rendering" }, { slug: "attribute-binding", label: "Attribute Binding" }, { slug: "style-binding", label: "Style Binding" }] },
  { section: "Interaction", items: [{ slug: "event-binding", label: "Event Binding" }, { slug: "two-way-binding", label: "Two-way Binding" }] },
  { section: "Features", items: [{ slug: "i18n", label: "i18n" }, { slug: "lifecycle", label: "Lifecycle Hooks" }, { slug: "block-insertion", label: "Block Insertion" }, { slug: "lazyload", label: "Image Lazy Loading" }, { slug: "svg-inline", label: "SVG Inlining" }, { slug: "effects", label: "Render Effects" }] },
  { section: "Reference", items: [{ slug: "constructor-options", label: "Constructor Options" }, { slug: "instance-api", label: "Instance API" }, { slug: "render-shorthand", label: "Render Shorthand" }, { slug: "global-helpers", label: "Global Helpers" }, { slug: "deprecations", label: "Deprecations" }] },
];

// English section label -> Traditional Chinese section label
const NAV_ZH_SECTION = {
  "Overview": "總覽",
  "Concepts": "核心概念",
  "Template Syntax": "模板語法",
  "Interaction": "互動",
  "Features": "功能",
  "Reference": "參考",
};

// slug -> Traditional Chinese nav label
const NAV_ZH_LABEL = {
  "getting-started": "快速開始",
  "architecture": "架構",
  "rendering-pipeline": "渲染流程",
  "reactive-data": "響應式資料",
  "text-binding": "文字綁定",
  "built-in-functions": "內建函式",
  "conditional-rendering": "條件渲染",
  "loop-rendering": "迴圈渲染",
  "attribute-binding": "屬性綁定",
  "style-binding": "樣式綁定",
  "event-binding": "事件綁定",
  "two-way-binding": "表單綁定",
  "i18n": "i18n",
  "lifecycle": "生命週期鉤子",
  "block-insertion": "區塊插入",
  "lazyload": "圖片延遲載入",
  "svg-inline": "SVG 內嵌",
  "effects": "渲染效果",
  "constructor-options": "建構子選項",
  "instance-api": "實例 API",
  "render-shorthand": "render 簡寫語法",
  "global-helpers": "全域工具",
  "deprecations": "淘汰計畫",
};

const NAV_JA_SECTION = {
  "Overview": "概要",
  "Concepts": "コンセプト",
  "Template Syntax": "テンプレート構文",
  "Interaction": "インタラクション",
  "Features": "機能",
  "Reference": "リファレンス",
};

const NAV_JA_LABEL = {
  "getting-started": "はじめに",
  "architecture": "アーキテクチャ",
  "rendering-pipeline": "レンダリングパイプライン",
  "reactive-data": "リアクティブデータ",
  "text-binding": "テキストバインディング",
  "built-in-functions": "組み込み関数",
  "conditional-rendering": "条件付きレンダリング",
  "loop-rendering": "ループレンダリング",
  "attribute-binding": "属性バインディング",
  "style-binding": "スタイルバインディング",
  "event-binding": "イベントバインディング",
  "two-way-binding": "双方向バインディング",
  "i18n": "i18n",
  "lifecycle": "ライフサイクルフック",
  "block-insertion": "ブロック挿入",
  "lazyload": "画像の遅延読み込み",
  "svg-inline": "SVG インライン化",
  "effects": "レンダリングエフェクト",
  "constructor-options": "コンストラクタオプション",
  "instance-api": "インスタンス API",
  "render-shorthand": "render 省略記法",
  "global-helpers": "グローバルヘルパー",
  "deprecations": "非推奨",
};

const NAV_KO_SECTION = {
  "Overview": "개요",
  "Concepts": "개념",
  "Template Syntax": "템플릿 문법",
  "Interaction": "상호작용",
  "Features": "기능",
  "Reference": "레퍼런스",
};

const NAV_KO_LABEL = {
  "getting-started": "시작하기",
  "architecture": "아키텍처",
  "rendering-pipeline": "렌더링 파이프라인",
  "reactive-data": "반응형 데이터",
  "text-binding": "텍스트 바인딩",
  "built-in-functions": "내장 함수",
  "conditional-rendering": "조건부 렌더링",
  "loop-rendering": "반복 렌더링",
  "attribute-binding": "속성 바인딩",
  "style-binding": "스타일 바인딩",
  "event-binding": "이벤트 바인딩",
  "two-way-binding": "양방향 바인딩",
  "i18n": "i18n",
  "lifecycle": "라이프사이클 훅",
  "block-insertion": "블록 삽입",
  "lazyload": "이미지 지연 로딩",
  "svg-inline": "SVG 인라인화",
  "effects": "렌더링 효과",
  "constructor-options": "생성자 옵션",
  "instance-api": "인스턴스 API",
  "render-shorthand": "render 축약 문법",
  "global-helpers": "전역 헬퍼",
  "deprecations": "지원 중단",
};

const NAV_SECTIONS = { zh: NAV_ZH_SECTION, ja: NAV_JA_SECTION, ko: NAV_KO_SECTION };
const NAV_LABELS = { zh: NAV_ZH_LABEL, ja: NAV_JA_LABEL, ko: NAV_KO_LABEL };

const START_SLUGS = ["home", "updates"];
const MAX_UPDATE_DAYS = 14;
NAV.splice(0, NAV.length, {
  section: UI[ROOT_LANG].start,
  items: [{ slug: "home", label: UI[ROOT_LANG].home }, { slug: "updates", label: UI[ROOT_LANG].updates }],
}, ...NAV.map(g => ({ ...g, items: g.items.filter(i => !START_SLUGS.includes(i.slug)) })).filter(g => g.items.length));
for (const lang of SUB_LANGS) {
  Object.assign(NAV_SECTIONS[lang], { [UI[ROOT_LANG].start]: UI[lang].start });
  Object.assign(NAV_LABELS[lang], { home: UI[lang].home, updates: UI[lang].updates });
}
const sectionOf = (section, lang) => NAV_SECTIONS[lang]?.[section] || section;
const labelOf = (item, lang) => NAV_LABELS[lang]?.[item.slug] || item.label;

function slugify(text) {
  // keep CJK and Hangul ranges so Chinese, Japanese and Korean headings produce usable anchor ids (empty ids break the TOC)
  return text.toLowerCase()
    .replace(/[^\w\s一-鿿㐀-䶿ぁ-ヿ豈-﫿가-힣ᄀ-ᇿ㄰-㆏-]/g, "")
    .replace(/\s+/g, "-").replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildSidebar(activeSlug, lang = ROOT_LANG) {
  let html = "";
  for (const group of NAV) {
    const items = group.items.filter(i => lang === ROOT_LANG || hasPage(lang, i.slug));
    if (!items.length) continue;
    html += `<div class="nav-divider"></div>\n`;
    html += `<div class="nav-section">${sectionOf(group.section, lang)}</div>\n`;
    for (const item of items) {
      const cls = item.slug === activeSlug ? " active" : "";
      html += `<a class="nav-item${cls}" href="${pathOf(lang, item.slug)}">${labelOf(item, lang)}</a>\n`;
    }
  }
  if (TAGS.length) {
    html += `<div class="nav-divider"></div>\n`;
    html += `<a class="nav-item" href="/released/">${UI[lang].released}</a>\n`;
  }
  return html.replace(/^<div class="nav-divider"><\/div>\n/, "");
}

function searchBox(lang) {
  const ui = UI[lang];
  return `<div class="nav-search"><input type="search" placeholder="${ui.search}" aria-label="${ui.search}" autocomplete="off" data-index="${prefixOf(lang)}/search.json"><p class="nav-search-empty" hidden>${ui.searchEmpty}</p></div>`;
}

const LANG_PREFIX_RE = SUB_LANGS.length > 1 ? `(?:${SUB_LANGS.join("|")})` : SUB_LANGS[0] || "(?!)";
const SEARCH_SCRIPT = String.raw`<script>(function(){var box=document.querySelector(".nav-search input");if(!box)return;var idx=null,loading=null;function load(){if(idx)return Promise.resolve(idx);if(!loading)loading=fetch(box.dataset.index).then(function(r){return r.json()}).then(function(d){idx={};d.forEach(function(e){idx[e.s]=e.t});return idx}).catch(function(){idx={};return idx});return loading}function slugOf(h){var p=(h||"/").replace(/[?#].*$/,"").replace(/\/+$/,"").replace(/^\/(${LANG_PREFIX_RE}(\/|$))?/,"");return p===""?"home":p}function apply(){var terms=box.value.trim().toLowerCase().split(/\s+/).filter(Boolean),nav=box.closest(".sidebar"),shown=0,group=[];function flush(){var any=group.some(function(el){return el.classList.contains("nav-item")&&!el.classList.contains("nav-hidden")});group.forEach(function(el){if(!el.classList.contains("nav-item"))el.classList.toggle("nav-hidden",terms.length>0&&!any)});group=[]}Array.prototype.slice.call(nav.children).forEach(function(el){if(el.classList.contains("nav-search"))return;if(el.classList.contains("nav-divider"))flush();if(el.classList.contains("nav-item")){var t=(el.textContent+" "+((idx&&idx[slugOf(el.getAttribute("href"))])||"")).toLowerCase(),ok=terms.every(function(w){return t.indexOf(w)>=0});el.classList.toggle("nav-hidden",!ok);if(ok)shown++}group.push(el)});flush();nav.querySelector(".nav-search-empty").hidden=!(terms.length&&!shown)}box.addEventListener("focus",load);box.addEventListener("input",function(){load().then(apply)});box.addEventListener("keydown",function(e){if(e.key==="Escape"){box.value="";apply()}if(e.key==="Enter"){var a=box.closest(".sidebar").querySelector(".nav-item:not(.nav-hidden)");if(a)location.href=a.href}})})()</script>`;

const PAGE_SEQ = {};
function pageNav(slug, lang) {
  if (!PAGE_SEQ[lang]) PAGE_SEQ[lang] = NAV.flatMap(g => g.items).filter(i => hasPage(lang, i.slug));
  const seq = PAGE_SEQ[lang];
  const i = seq.findIndex(p => p.slug === slug);
  if (i < 0) return "";
  const ui = UI[lang];
  const link = (p, cls, tag) => p ? `<a class="page-nav-link ${cls}" href="${pathOf(lang, p.slug)}" rel="${cls}"><span class="page-nav-tag">${tag}</span><span class="page-nav-title">${escapeHtml(labelOf(p, lang))}</span></a>` : "";
  return `<nav class="page-nav" aria-label="${ui.pageNav}">${link(seq[i - 1], "prev", ui.prev)}${link(seq[i + 1], "next", ui.next)}</nav>`;
}

// release pages are EN-only; sidebar lists every tag grouped by minor version
function buildVersionSidebar(activeTag, tags, dates) {
  let html = '<a class="nav-item" href="/">Documentation</a>\n';
  html += `<div class="nav-divider"></div>\n`;
  for (const [minor, versions] of groupByMinor(tags)) {
    html += `<div class="nav-section">${minor}</div>\n`;
    for (const v of versions) {
      const cls = v === activeTag ? " active" : "";
      const date = dates[v] ? `<span class="nav-date">${dates[v]}</span>` : "";
      html += `<a class="nav-item${cls}" href="/released/${v}">${v}${date}</a>\n`;
    }
  }
  return html;
}

function buildTOC(html, lang = "en") {
  const tocTitle = UI[lang].toc;
  const headings = [];
  const regex = /<h([23])[^>]*id="([^"]*)"[^>]*>(.*?)<\/h\1>/g;
  let m;
  while ((m = regex.exec(html)) !== null) {
    headings.push({ depth: parseInt(m[1]), id: m[2], text: m[3].replace(/<[^>]+>/g, "") });
  }
  if (!headings.length) return `<div class="toc-title">${tocTitle}</div>`;
  let toc = `<div class="toc-title">${tocTitle}</div>\n`;
  for (const h of headings) {
    const cls = h.depth === 3 ? " depth-3" : "";
    toc += `<a class="toc-link${cls}" href="#${h.id}">${h.text}</a>\n`;
  }
  return toc;
}

function addHeadingIds(html) {
  return html.replace(/<h([1-4])( class="[^"]*")?>(.*?)<\/h\1>/g, (match, level, cls = "", text) => {
    const id = slugify(text.replace(/<[^>]+>/g, ""));
    return `<h${level}${cls} id="${id}">${text}</h${level}>`;
  });
}

function renderMarkdown(md) {
  const ast = Parse(md);
  const html = ast.map((node, i) => {
    const block = ast.slice(i, i + 1).html();
    return node.type === "heading" ? block.replace(/^<span class="md-h(\d)">([\s\S]*)<\/span>$/, '<h$1 class="md-h$1">$2</h$1>') : block;
  }).join("");
  let imageCount = 0;
  return html
    .replace(/(<a href="(?:#|\/(?!\/))[^"]*"[^>]*?) target="_blank" rel="noopener"/g, "$1")
    .replace(/<img(?![^>]*\sloading=)/g, tag => imageCount++ === 0 ? tag : `${tag} loading="lazy" decoding="async"`);
}

function stripH1(raw) {
  const lines = raw.split("\n");
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(`{3,}|~{3,})/.test(lines[i])) fence = !fence;
    else if (!fence && /^# /.test(lines[i])) {
      lines.splice(i, 1);
      return lines.join("\n");
    }
  }
  return raw;
}

function renderDemos(html, lang = "en") {
  if (!DEMO_SCRIPT) return html;
  const label = UI[lang].preview;
  const pkg = DEMO_SCRIPT.match(/\/npm\/((?:@[^/]+\/)?[^/]+)/)?.[1] || "";
  return html.replace(/<pre class="prettyprint" name="demo"><code name="demo">([\s\S]*?)<\/code>(<button[^>]* class="copy"[^>]*><\/button>)<\/pre>/g,
    `<div class="demo"><pre class="prettyprint" name="html"><code class="language-html" name="html">$1</code>$2</pre><div class="demo-bar">${label}${pkg ? ` · ${pkg}` : ""}</div><iframe title="${label}"></iframe></div>`);
}

function ensureH1(html, text) {
  if (html.includes("<h1")) return html;
  return `<h1 class="md-h1" id="${slugify(text)}">${text}</h1>\n${html}`;
}

function markdownHref(slug, lang = ROOT_LANG) {
  if (slug === "released") return "/released/index.md";
  if (slug.startsWith("released/")) return `/${slug}.md`;
  return slug === "home" ? `${prefixOf(lang)}/index.md` : `${prefixOf(lang)}/${slug}.md`;
}

function profileLabel(url) {
  const host = new URL(url).hostname.replace(/^www\./, "");
  const known = { "github.com": "GitHub", "linkedin.com": "LinkedIn", "x.com": "X", "twitter.com": "X" };
  return known[host] || host;
}

const trimSlash = url => url.replace(/\/+$/, "");
const BYLINE_LINKS = SAME_AS
  .filter(u => trimSlash(u) !== trimSlash(AUTHOR_URL) && trimSlash(u) !== `https://github.com/${AUTHOR_HANDLE}`)
  .map(u => ` · <a href="${u}" target="_blank" rel="noopener">${profileLabel(u)}</a>`)
  .join("");

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function switchHref(lang, slug) {
  if (slug !== "404" && hasPage(lang, slug)) return pathOf(lang, slug);
  return hasPage(lang, "home") ? pathOf(lang, "home") : pathOf(lang, "updates");
}

function renderPage(slug, title, description, keywords, sidebar, content, toc, lang = ROOT_LANG, dates = null) {
  const ui = UI[lang];
  const meta = LANG_META[lang];
  const prefix = prefixOf(lang);
  const homeHref = `${prefix}/`;
  const isReleased = slug === "released" || slug.startsWith("released/");
  const base = `${DOMAIN}${prefix}`;
  const canonical = `${DOMAIN}${slug === "released" ? "/released/" : pathOf(lang, slug)}`;
  const keywordList = keywords.split(",").map(k => k.trim()).filter(Boolean);
  const fullKeywords = [...keywordList, ...BRAND_KEYWORDS.filter(k => !keywordList.includes(k))].join(", ");
  const fullTitle = slug === "home" ? HOME_TITLES[lang] : `${title}${ui.sep}${SITE_NAME}`;

  const peers = seoLocales.get(slug) || [];
  const variants = isReleased || slug === "404" || peers.length < 2 ? [] : peers.map(l => [l, `${DOMAIN}${pathOf(l, slug)}`]);
  const xDefault = X_DEFAULT && variants.length ? (variants.find(([l]) => l === X_DEFAULT) || variants[0])[1] : "";
  const altLinks = [
    ...variants.map(([l, url]) => `<link rel="alternate" hreflang="${LANG_META[l].hreflang}" href="${url}" />`),
    ...(xDefault ? [`<link rel="alternate" hreflang="x-default" href="${xDefault}" />`] : []),
  ].map(link => `${link}\n    `).join("");

  const inLanguage = meta.hreflang;
  const personName = personNameOf(lang);
  const personAltNames = [...new Set([PERSON_NAME, ...LANGS.map(personNameOf), ...PERSON_ALT_NAMES])].filter((n) => n && n !== personName);
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    "name": personName,
    ...(personAltNames.length ? { "alternateName": personAltNames } : {}),
    "url": AUTHOR_URL,
    ...(SAME_AS.length ? { "sameAs": SAME_AS } : {}),
  };
  const orgName = orgNameOf(lang);
  const orgAltNames = [...new Set([ORG_NAME, ...LANGS.map(orgNameOf)])].filter(n => n && n !== orgName);
  const org = ORG_NAME
    ? {
      "@type": "Organization",
      "@id": ORG_ID,
      "name": orgName,
      ...(orgAltNames.length ? { "alternateName": orgAltNames.length === 1 ? orgAltNames[0] : orgAltNames } : {}),
      "url": ORG_URL,
      "founder": { "@id": PERSON_ID },
      ...(ORG_SAME_AS.length ? { "sameAs": ORG_SAME_AS } : {}),
    }
    : null;
  const publisher = { "@id": org ? ORG_ID : PERSON_ID };
  const website = {
    "@type": "WebSite",
    "@id": `${DOMAIN}/#website`,
    "name": SITE_NAME,
    "url": `${DOMAIN}/`,
    "inLanguage": LANGS.map(l => LANG_META[l].hreflang),
    "publisher": publisher,
  };
  const nodeOf = dateProps => slug === "home"
    ? {
      "@type": "SoftwareSourceCode",
      "@id": `${DOMAIN}/#software`,
      "name": SITE_NAME,
      "description": description,
      "url": canonical,
      "inLanguage": inLanguage,
      "codeRepository": `https://github.com/${REPO}`,
      ...(PROGRAMMING_LANGUAGE ? { "programmingLanguage": PROGRAMMING_LANGUAGE } : {}),
      ...(LICENSE_URL ? { "license": LICENSE_URL } : {}),
      ...(LATEST_VERSION ? { "version": LATEST_VERSION } : {}),
      ...dateProps,
      "author": { "@id": PERSON_ID },
      "publisher": publisher,
    }
    : {
      "@type": "TechArticle",
      "headline": fullTitle,
      "description": description,
      "url": canonical,
      "inLanguage": inLanguage,
      "isPartOf": { "@id": website["@id"] },
      ...dateProps,
      "author": { "@id": PERSON_ID },
      "publisher": publisher,
    };
  const breadcrumb = slug === "home" || slug === "404" ? null : {
    "@type": "BreadcrumbList",
    "@id": `${canonical}#breadcrumb`,
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": SITE_NAME, "item": `${base}/` },
      { "@type": "ListItem", "position": 2, "name": title, "item": canonical },
    ],
  };
  const graphOf = dateProps => [person, ...(org ? [org] : []), website, nodeOf(dateProps), ...(breadcrumb ? [breadcrumb] : [])];
  if (typeof dates === "function") dates = dates();
  const graph = graphOf(dates ? { "datePublished": dates.published, "dateModified": dates.modified } : {});
  const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });

  const authorName = authorNameOf(lang);
  const orgSegment = ORG_NAME ? ` · ${orgName}` : "";
  const dateLabel = slug.startsWith("released/") ? "Released" : ui.lastUpdated;
  const dateLine = dates ? `<p class="page-date">${dateLabel} <time datetime="${dates.modified}">${dates.modified}</time></p>` : "";
  const body = dateLine ? content.replace("</h1>", `</h1>\n${dateLine}`) : content;
  const taglineSegment = TAGLINE ? ` · ${TAGLINE}` : "";
  const handleLink = `<a href="https://github.com/${AUTHOR_HANDLE}" target="_blank" rel="noopener">${AUTHOR_HANDLE}</a>`;
  const agentLinks = !HAS_SEO || slug === "404" ? "" : ` · <a href="/llms.txt">llms.txt</a> · <a href="${markdownHref(slug, lang)}" type="text/markdown">${ui.markdown}</a>`;
  const langLinks = isReleased || slug === "404" ? "" : LANGS.filter(l => l !== lang).map(l => ` · <a href="${switchHref(l, slug)}" lang="${LANG_META[l].hreflang}" hreflang="${LANG_META[l].hreflang}">${LANG_META[l].name}</a>`).join("");
  const byline = `<footer class="byline">${ui.byline(`<a href="${AUTHOR_URL}" rel="author">${authorName}</a>`, handleLink)}${orgSegment}${taglineSegment}${BYLINE_LINKS}${agentLinks}${langLinks}</footer>`;

  const langPicker = isReleased || LANGS.length < 2 ? "" : `<label class="lang-picker"><i class="fa-solid fa-language" aria-hidden="true"></i><select aria-label="${ui.language}" onchange="location.href=this.value">${LANGS.map(l => `<option value="${switchHref(l, slug)}" lang="${LANG_META[l].hreflang}"${l === lang ? " selected" : ""}>${LANG_META[l].name}</option>`).join("")}</select></label>`;

  const ogImage = OG_IMAGE
    ? `
    <meta property="og:image" content="${OG_IMAGE}" />`
    : "";
  const twitterImage = OG_IMAGE
    ? `
    <meta name="twitter:image" content="${OG_IMAGE}" />`
    : "";

  const analytics = GTAG_ID
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}"></script>
    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${GTAG_ID}");</script>
    `
    : "";

  const titleHtml = escapeHtml(fullTitle);
  const descriptionHtml = escapeHtml(description);
  const keywordsHtml = escapeHtml(fullKeywords);

  return `<!doctype html>
<html lang="${inLanguage}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${titleHtml}</title>
    ${slug === "404" ? `<meta name="robots" content="noindex" />
    ` : HAS_SEO ? `<meta name="robots" content="${slug === "released" || slug.startsWith("released/") ? "noindex, follow" : "index, follow"}" />
    <meta name="title" content="${titleHtml}" />
    <meta name="description" content="${descriptionHtml}" />
    ${keywordsHtml ? `<meta name="keywords" content="${keywordsHtml}" />
    ` : ""}<meta name="author" content="${authorName}" />
    <link rel="author" href="${AUTHOR_URL}" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" type="text/markdown" href="${DOMAIN}${markdownHref(slug, lang)}" />
    <link rel="describedby" href="${DOMAIN}/llms.txt" />
    <link rel="help" type="text/markdown" href="${AGENT_GUIDE_URL}" title="QuickUI generation guide for AI agents" />
    ${FAVICON ? `<link rel="icon" href="${FAVICON}" />
    ` : ""}    ${altLinks}<meta property="og:title" content="${titleHtml}" />
    <meta property="og:description" content="${descriptionHtml}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:type" content="${slug === "home" ? "website" : "article"}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="${meta.locale}" />${ogImage}
    <meta name="twitter:card" content="${OG_IMAGE ? "summary_large_image" : "summary"}" />
    <meta name="twitter:title" content="${titleHtml}" />
    <meta name="twitter:description" content="${descriptionHtml}" />${twitterImage}
    <script type="application/ld+json">${jsonLd}</script>
    ` : ""}${analytics}<link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" referrerpolicy="no-referrer" />
    <link rel="stylesheet" href="/docs.css" />
    <link rel="stylesheet" href="${NANOMD_CSS_HREF}" />
    ${DEMO_SCRIPT ? `<script src="${DEMO_SCRIPT}"${Object.entries(DEMO_SCRIPT_ATTRS).map(([k, v]) => ` ${k}="${v}"`).join("")}${DEMO_LOG_IGNORE.length ? ` data-demo-ignore='${JSON.stringify(DEMO_LOG_IGNORE).replace(/&/g, "&amp;").replace(/'/g, "&#39;")}'` : ""}${DEMO_SCRIPT === NANOMD_SCRIPT ? ' data-nanomd-css="off"' : ' type="text/plain"'} data-demo defer></script>
    ` : ""}${NANOMD_SCRIPT !== DEMO_SCRIPT ? `<script src="${NANOMD_SCRIPT}" data-nanomd-css="off" defer></script>
    ` : ""}<script src="${QUICKUI_SCRIPT}" defer></script>
  </head>
  <body>
    <header class="header">
      <button class="mobile-menu-btn" onclick="document.querySelector('.sidebar').classList.toggle('open');revealNav()" aria-label="Menu"><i class="fa-solid fa-bars"></i></button>
      <a href="${homeHref}" class="header-logo">${REPO}</a>
      ${LATEST_VERSION ? `<a class="header-version" href="/released/${LATEST_VERSION}">${LATEST_VERSION}</a>` : ""}
      <div class="header-links">
        <a href="${homeHref}">${ui.home}</a>
        <a href="https://github.com/${REPO}" target="_blank" rel="noopener">GitHub</a>
      </div>${langPicker ? `
      ${langPicker}` : ""}
    </header>
    <div class="layout">
      <nav class="sidebar">${isReleased ? "" : searchBox(lang)}${sidebar}</nav>
      <main class="content"><div class="nanomd" data-mode="light">${body}</div>${slug === "404" || isReleased ? "" : pageNav(slug, lang)}${byline}</main>
      <aside class="toc">${toc}</aside>
    </div>
    <script>
      function revealNav(){
        var s=document.querySelector('.sidebar'),a=s&&s.querySelector('.nav-item.active');
        if(!a||!s.clientHeight)return;
        s.scrollTop=a.offsetTop-(s.clientHeight-a.offsetHeight)/2;
      }
      revealNav();
      document.querySelectorAll('.sidebar .nav-item').forEach(function(el){
        el.addEventListener('click',function(){document.querySelector('.sidebar').classList.remove('open')})
      });
      var tocObs=new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if(e.isIntersecting){
            document.querySelectorAll('.toc-link').forEach(function(l){
              l.classList.toggle('active',l.getAttribute('href')==='#'+e.target.id)
            })
          }
        })
      },{rootMargin:'-80px 0px -70% 0px'});
      document.querySelectorAll('.content h2,.content h3').forEach(function(h){tocObs.observe(h)});
    </script>
    ${isReleased ? "" : SEARCH_SCRIPT}
    ${content.includes('class="demo"') ? `<script src="/demo.js" defer></script>` : ""}
    <script>addEventListener("DOMContentLoaded",function(){MDParser.Init({enable:${JSON.stringify({ highlight: content.includes('class="prettyprint"'), mermaid: content.includes('class="md-mermaid"'), latex: /class="md-math(-inline)?"/.test(content), chartjs: content.includes('class="md-chart"') })}}).then(function(){return MDParser.Refresh(document.querySelector(".content>.nanomd"))}).catch(function(e){console.error(e.message)})})</script>
  </body>
</html>`;
}

function releaseDescription(md, tag) {
  const fallback = `${SITE_NAME} ${tag} release notes — changelog, new features, and fixes.`;
  const match = md.match(/^## Summary\s*\n+([^\n#][^\n]*)/m);
  if (!match) return fallback;
  const text = `${SITE_NAME} ${tag}: ${match[1].replace(/["`]/g, "").trim()}`;
  if (text.length <= 155) return text;
  const cut = text.slice(0, 155);
  const sentence = cut.lastIndexOf(". ");
  if (sentence > 60) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}

for (const lang of LANGS) fs.mkdirSync(langDir(lang), { recursive: true });

const allSlugs = NAV.flatMap(g => g.items.map(i => i.slug));
const buildOrder = [...allSlugs.filter(s => s !== "updates"), "updates"];
const seoLocales = new Map(buildOrder.map(s => [s, LANGS.filter(l => hasPage(l, s))]));
const builtSlugs = Object.fromEntries(LANGS.map(l => [l, []]));
const pageMd = Object.fromEntries(LANGS.map(l => [l, {}]));
const fullText = Object.fromEntries(LANGS.map(l => [l, []]));

function updatesMarkdown(lang) {
  const ui = UI[lang];
  const entries = NAV.flatMap(g => g.items)
    .filter(i => i.slug !== "updates" && pageMd[lang][i.slug])
    .map(i => ({ ...i, date: DATES[dateKeyOf(lang, i.slug)] }))
    .filter(i => i.date);
  const launch = entries.reduce((min, i) => (!min || i.date.published < min ? i.date.published : min), "");
  const days = new Map();
  for (const i of entries) {
    const day = days.get(i.date.modified) || { launched: 0, items: [] };
    if (i.date.published === launch && i.date.modified === launch) day.launched++;
    else day.items.push(i);
    days.set(i.date.modified, day);
  }
  let md = ui.updatesMd(MAX_UPDATE_DAYS);
  for (const [date, day] of [...days].sort((a, b) => b[0].localeCompare(a[0])).slice(0, MAX_UPDATE_DAYS)) {
    md += `\n## ${date}\n\n`;
    if (day.launched) md += ui.launched(day.launched);
    for (const i of day.items) md += ui.updateItem(labelOf(i, lang), pathOf(lang, i.slug), i.date.published === i.date.modified);
  }
  return md;
}

function buildPage(slug, lang) {
  const generated = slug === "updates";
  const md = generated ? updatesMarkdown(lang) : withAgentNote(fs.readFileSync(sourcePath(lang, slug), "utf-8"), lang);
  let html = renderDemos(addHeadingIds(renderMarkdown(md)), lang);
  if (slug === "home") html = ensureH1(html, REPO);

  const item = NAV.flatMap(g => g.items).find(i => i.slug === slug) || { slug, label: slug };
  const rootDesc = DESCRIPTIONS[ROOT_LANG][slug] || "";
  const desc = DESCRIPTIONS[lang][slug] || (generated ? md.split("\n")[2] : rootDesc);
  const page = renderPage(slug, TITLES[lang][slug] || labelOf(item, lang), desc, KEYWORDS[lang][slug] || "", buildSidebar(slug, lang), html, buildTOC(html, lang), lang, () => stampDates(dateKeyOf(lang, slug), md));

  const outPath = path.join(langDir(lang), slug === "home" ? "index.html" : `${slug}.html`);
  fs.writeFileSync(outPath, page);
  fs.writeFileSync(path.join(OUT_DIR, markdownHref(slug, lang)), md);
  pageMd[lang][slug] = md;
  fullText[lang].push(`---\n\nSource: ${DOMAIN}${markdownHref(slug, lang)}\n\n${md.trim()}\n`);
  builtSlugs[lang].push(slug);
  console.log(`OK: ${outPath}`);
}

for (const slug of buildOrder) {
  if (slug !== "updates" && !fs.existsSync(sourcePath(ROOT_LANG, slug))) {
    console.warn(`SKIP: ${slug}.md not found`);
    continue;
  }
  for (const lang of LANGS) {
    if (seoLocales.get(slug).includes(lang)) buildPage(slug, lang);
  }
}
for (const lang of SUB_LANGS) {
  const missing = allSlugs.filter(s => s !== "updates" && fs.existsSync(sourcePath(ROOT_LANG, s)) && !builtSlugs[lang].includes(s));
  if (missing.length) console.warn(`[Not found] ${lang}: ${missing.length} page(s) have no <slug>.${lang}.md and are not built under /${lang}/: ${missing.join(", ")}`);
}

const headingsOf = md => md.split("\n").filter(l => /^#{2,3} /.test(l)).map(l => l.replace(/^#+ /, ""));
for (const lang of LANGS) {
  if (lang !== ROOT_LANG && !builtSlugs[lang].length) continue;
  const searchIndex = NAV.flatMap(g => g.items.filter(i => pageMd[lang][i.slug]).map(i => ({
    s: i.slug,
    t: [sectionOf(g.section, lang), i.slug, DESCRIPTIONS[lang][i.slug] || "", KEYWORDS[lang][i.slug] || "", ...headingsOf(pageMd[lang][i.slug])].join(" ").toLowerCase(),
  })));
  fs.writeFileSync(path.join(langDir(lang), "search.json"), JSON.stringify(searchIndex));
}
console.log("OK: search.json");

// === release pages (public/docs/tags/*.md -> /released/<tag>) ===
const releaseTags = [];

if (TAGS.length) {
  fs.mkdirSync(RELEASED_DIR, { recursive: true });

  for (const tag of TAGS) {
    const raw = fs.readFileSync(path.join(TAGS_DIR, `${tag}.md`), "utf-8");
    const heading = `# ${tag} Release Notes`;
    const md = `${heading}\n\n${stripH1(raw)}`;
    const html = addHeadingIds(renderMarkdown(md));
    const sidebar = buildVersionSidebar(tag, TAGS, TAG_DATES);
    const toc = buildTOC(html);
    const desc = releaseDescription(md, tag);
    const kw = `${SITE_NAME.toLowerCase()}, release notes, changelog, ${tag}`;
    const releaseDates = TAG_DATES[tag] ? { published: TAG_DATES[tag], modified: TAG_DATES[tag] } : null;
    const page = renderPage(`released/${tag}`, `${tag} Release Notes`, desc, kw, sidebar, html, toc, "en", releaseDates);
    fs.writeFileSync(path.join(RELEASED_DIR, `${tag}.html`), page);
    fs.writeFileSync(path.join(RELEASED_DIR, `${tag}.md`), md);
    releaseTags.push(tag);
  }

  let listHtml = `<h1 class="md-h1">Release Notes</h1>\n<span class="md-line">All ${SITE_NAME} releases.</span>\n`;
  for (const [minor, versions] of groupByMinor(TAGS)) {
    listHtml += `<h2 class="md-h2">${minor}</h2>\n<ul class="md-list">\n`;
    for (const v of versions) {
      const date = TAG_DATES[v] ? ` <span style="color:var(--muted);font-size:13px">${TAG_DATES[v]}</span>` : "";
      listHtml += `<li><a class="md-link" href="/released/${v}">${v}</a>${date}</li>\n`;
    }
    listHtml += `</ul>\n`;
  }
  listHtml = addHeadingIds(listHtml);
  const indexPage = renderPage(
    "released",
    "Release Notes",
    `All ${SITE_NAME} release notes — changelogs, features, and fixes by version.`,
    `${SITE_NAME.toLowerCase()}, releases, changelog, version history`,
    buildVersionSidebar("", TAGS, TAG_DATES),
    listHtml,
    buildTOC(listHtml),
    "en",
    { published: TAG_DATES[TAGS[TAGS.length - 1]], modified: TAG_DATES[TAGS[0]] },
  );
  fs.writeFileSync(path.join(RELEASED_DIR, "index.html"), indexPage);
  let listMd = `# Release Notes\n\nAll ${SITE_NAME} releases.\n`;
  for (const [minor, versions] of groupByMinor(TAGS)) {
    listMd += `\n## ${minor}\n\n`;
    for (const v of versions) listMd += `- [${v}](${DOMAIN}/released/${v}.md)${TAG_DATES[v] ? ` ${TAG_DATES[v]}` : ""}\n`;
  }
  fs.writeFileSync(path.join(RELEASED_DIR, "index.md"), listMd);
  console.log(`OK: ${releaseTags.length} release pages + index`);
}

function projectIntro(md) {
  const lines = md.split("\n");
  let fence = false;
  let plain = "";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^(`{3,}|~{3,})/.test(line)) fence = !fence;
    if (fence) continue;
    if (line.startsWith(">") && !(lines[i - 1] || "").trim().startsWith(">")) {
      const block = [];
      for (let j = i; j < lines.length && lines[j].trim().startsWith(">"); j++) block.push(lines[j].trim().replace(/^>\s?/, ""));
      if (!block[0].startsWith("[!") && block.join(" ").trim()) return block.join(" ").trim();
    }
    if (!plain && /^[\p{L}\p{N}*_]/u.test(line) && line.length > 30) plain = line;
  }
  return plain;
}

function buildNotFound(lang) {
  const intro = projectIntro(pageMd[lang].home || pageMd[ROOT_LANG].home || "");
  let md = UI[lang].notFoundMd(prefixOf(lang), intro);
  for (const group of NAV) {
    const items = group.items.filter(i => builtSlugs[lang].includes(i.slug) && pageMd[ROOT_LANG][i.slug]);
    if (!items.length) continue;
    md += `\n## ${sectionOf(group.section, lang)}\n\n`;
    for (const i of items) md += `- [${labelOf(i, lang)}](${pathOf(lang, i.slug)})\n`;
  }
  const html = addHeadingIds(renderMarkdown(md));
  const page = renderPage("404", UI[lang].notFound, "", "", buildSidebar("", lang), html, buildTOC(html, lang), lang, null);
  const out = path.join(langDir(lang), "404.html");
  fs.writeFileSync(out, page);
  console.log(`OK: ${out}`);
}

for (const lang of LANGS) {
  if (lang === ROOT_LANG || builtSlugs[lang].length) buildNotFound(lang);
}

const pathOfKey = key => {
  const [lang, slug] = key.split(":");
  const prefix = lang === "en" || !LANG_META[lang] ? "" : `/${lang}`;
  return slug === "home" ? `${prefix}/` : `${prefix}/${slug}`;
};
const live = new Set([...LANGS.flatMap(l => builtSlugs[l].map(s => pathOf(l, s))), ...(releaseTags.length ? ["/released/", ...releaseTags.map(t => `/released/${t}`)] : [])]);
for (const [from, to] of Object.entries(REDIRECTS)) {
  if (live.has(from)) {
    console.error(`[Conflict] redirects.json: ${from} is a live page; remove the entry`);
    process.exit(1);
  }
  if (!live.has(to)) {
    console.error(`[Not found] redirects.json: ${from} -> ${to}: target is not a built page`);
    process.exit(1);
  }
}
const vanished = Object.keys(DATES).map(pathOfKey).filter(p => !live.has(p) && !REDIRECTS[p] && !REMOVED.has(p));
if (vanished.length) {
  console.error(`[Conflict] published pages missing without a decision: ${vanished.join(", ")}; restore the page, or after the user confirms add a 301 to redirects.json (split/rename) or the path to removed.json (serve 404)`);
  process.exit(1);
}

fs.writeFileSync(DATES_PATH, JSON.stringify(DATES, null, 2) + "\n");
const builtSummary = SUB_LANGS.length ? ` (${SUB_LANGS.map(l => `${builtSlugs[l].length} ${l}`).join(", ")})` : "";
if (!HAS_SEO) {
  console.log(`\nBuilt ${builtSlugs[ROOT_LANG].length} doc pages${builtSummary}, ${releaseTags.length} release pages without SEO output. Template ${TEMPLATE_VERSION}.`);
  process.exit(0);
}

// === sitemap.xml ===
const lastmodOf = key => DATES[key]?.modified || BUILD_DATE;
let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
const sitemapPaths = new Set();
for (const lang of LANGS) {
  for (const slug of builtSlugs[lang]) {
    if (slug === "404" || slug === "released" || slug.startsWith("released/")) continue;
    const route = pathOf(lang, slug);
    if (sitemapPaths.has(route)) throw new Error(`Duplicate sitemap route: ${route}`);
    sitemapPaths.add(route);
    sitemap += `  <url><loc>${escapeHtml(`${DOMAIN}${route}`)}</loc><lastmod>${lastmodOf(dateKeyOf(lang, slug))}</lastmod></url>\n`;
  }
}
sitemap += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, "public/sitemap.xml"), sitemap);
console.log(`OK: sitemap.xml`);

// === robots.txt ===
const aiprefPairs = [["train-ai", AI_TRAIN], ["ai-use", AI_INPUT], ["search", AI_SEARCH]].filter(([, v]) => v === "y" || v === "n");
const signalPairs = [["search", AI_SEARCH], ["ai-input", AI_INPUT], ["ai-train", AI_TRAIN]].filter(([, v]) => v === "y" || v === "n");
const contentUsage = aiprefPairs.map(([k, v]) => `${k}=${v}`).join(", ");
const contentSignal = signalPairs.map(([k, v]) => `${k}=${v === "y" ? "yes" : "no"}`).join(", ");
const robots = `User-agent: *
Allow: /
${contentSignal ? `Content-signal: ${contentSignal}\n` : ""}${AI_TRAIN === "y" || AI_TRAIN === "n" ? `\nUser-Agent: __usage_ai-training\n${AI_TRAIN === "y" ? "Allow" : "Disallow"}: /\n` : ""}
Sitemap: ${DOMAIN}/sitemap.xml
`;
fs.writeFileSync(path.join(__dirname, "public/robots.txt"), robots);
console.log("OK: robots.txt");

const homeMarkdown = LANGS.filter(l => builtSlugs[l].includes("home")).map(l => [pathOf(l, "home"), markdownHref("home", l)]);
const homeLinks = homeMarkdown.map(([p, md]) => `${p}\n  Link: <${DOMAIN}${md}>; rel="alternate"; type="text/markdown"\n\n`).join("");
const headers = `/*\n${contentUsage ? `  Content-Usage: ${contentUsage}\n` : ""}  Link: <${DOMAIN}/llms.txt>; rel="describedby"; type="text/plain"\n\n${homeLinks}/*.md
  Content-Type: text/markdown; charset=utf-8
  X-Robots-Tag: noindex

/*.txt
  Content-Type: text/plain; charset=utf-8

/*.json
  X-Robots-Tag: noindex

/released/*
  X-Robots-Tag: noindex, follow

/nanomd-*.css
  Cache-Control: public, max-age=31536000, immutable
`;
fs.writeFileSync(path.join(__dirname, "public/_headers"), headers);
console.log("OK: _headers");

const fullHeader = (desc, note) => `# ${SITE_NAME}\n\n> ${desc}\n\n${note}\n\nBefore generating QuickUI code, read the generation guide: ${AGENT_GUIDE_URL}\n\n`;
const fullLangs = LANGS.filter(l => fullText[l].length);
for (const lang of fullLangs) {
  fs.writeFileSync(path.join(langDir(lang), "llms-full.txt"), fullHeader(DESCRIPTIONS[lang].home || DESCRIPTIONS[ROOT_LANG].home, UI[lang].fullNote) + fullText[lang].join("\n"));
  console.log(`OK: ${prefixOf(lang).slice(1)}${prefixOf(lang) ? "/" : ""}llms-full.txt`);
}

function symbolIndex() {
  if (!fs.existsSync(SYMBOLS_PATH)) return [];
  const symbols = JSON.parse(fs.readFileSync(SYMBOLS_PATH, "utf-8"));
  const navOrder = allSlugs.filter(s => pageMd[ROOT_LANG][s] && !START_SLUGS.includes(s));
  const liveText = Object.fromEntries(navOrder.map(slug => [slug, pageMd[ROOT_LANG][slug].split("\n").filter(l => !/Removed in|移除於/.test(l)).join("\n")]));
  const refSlugs = new Set(NAV.filter(g => g.section === "Reference").flatMap(g => g.items.map(i => i.slug)));
  const isRef = slug => slug.startsWith("api-reference") || refSlugs.has(slug);
  const groups = new Map();
  for (const sym of symbols) {
    const name = sym.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const word = new RegExp(`\`[^\`\n]*(?<![\\w$-])${name}(?![\\w$-])[^\`\n]*\``, "g");
    const hits = navOrder
      .map(slug => ({ slug, count: (liveText[slug].match(word) || []).length }))
      .filter(h => h.count > 0);
    if (!hits.length) continue;
    const best = list => list.sort((a, b) => b.count - a.count)[0];
    const ref = best(hits.filter(h => isRef(h.slug)));
    const concept = best(hits.filter(h => !isRef(h.slug)));
    const pages = [ref, concept].filter(Boolean).map(h => h.slug);
    const key = `${sym.name}|${pages.join(",")}`;
    if (!groups.has(key)) groups.set(key, { name: sym.name, packages: [], pages });
    groups.get(key).packages.push(sym.package);
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// === llms.txt ===
const pageUrl = (slug, lang = ROOT_LANG) => `${DOMAIN}${markdownHref(slug, lang)}`;
const fullLinks = fullLangs.map(l => `[${LANG_META[l].short}](${DOMAIN}${prefixOf(l)}/llms-full.txt)`).join(" · ");
let llms = `# ${SITE_NAME}\n\n> ${DESCRIPTIONS[ROOT_LANG].home}\n\nMaintained by ${AUTHOR_NAME} (${AUTHOR_HANDLE})${ORG_NAME ? `, ${ORG_NAME}` : ""}${TAGLINE ? `, ${TAGLINE}` : ""}. Source: https://github.com/${REPO}\n\nFull text in one file: ${fullLinks}\n`;
llms += `\n## Agent Guide\n\n- [QuickUI generation guide](${AGENT_GUIDE_URL}): read before generating or editing QuickUI code; supported template syntax, unsupported forms and a pre-return checklist\n`;
for (const group of NAV) {
  const items = group.items.filter(i => builtSlugs[ROOT_LANG].includes(i.slug));
  if (!items.length) continue;
  llms += `\n## ${group.section}\n\n`;
  for (const item of items) {
    llms += `- [${item.label}](${pageUrl(item.slug)}): ${DESCRIPTIONS[ROOT_LANG][item.slug] || item.label}\n`;
  }
}
const symbolGroups = symbolIndex();
if (symbolGroups.length) {
  const navLabelOf = slug => NAV.flatMap(g => g.items).find(i => i.slug === slug)?.label || slug;
  llms += `\n## Symbols\n\nExported symbol -> page that documents it.\n\n`;
  for (const g of symbolGroups) {
    const links = g.pages.map(slug => `[${navLabelOf(slug)}](${pageUrl(slug)})`).join(", ");
    llms += `- \`${g.name}\` (${[...new Set(g.packages)].join(", ")}): ${links}\n`;
  }
}
for (const lang of SUB_LANGS) {
  if (!builtSlugs[lang].length) continue;
  llms += `\n## ${UI[lang].llmsSection}\n\n`;
  for (const slug of builtSlugs[lang]) {
    llms += `- [${NAV_LABELS[lang][slug] || slug}](${pageUrl(slug, lang)}): ${DESCRIPTIONS[lang][slug] || NAV_LABELS[lang][slug] || slug}\n`;
  }
}
if (releaseTags.length) {
  llms += `\n## Release Notes\n\n- [Release Notes](${DOMAIN}/released/index.md): ${SITE_NAME} changelog by version\n`;
}
fs.writeFileSync(path.join(__dirname, "public/llms.txt"), llms);
fs.copyFileSync(AGENT_GUIDE_SRC, path.join(OUT_DIR, AGENT_GUIDE_PATH.slice(1)));
console.log("OK: llms.txt");

console.log(`\nBuilt ${builtSlugs[ROOT_LANG].length} doc pages${builtSummary}, ${releaseTags.length} release pages. Template ${TEMPLATE_VERSION}.`);
