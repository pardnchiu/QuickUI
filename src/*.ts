const $document = document;
const $String = String;
const $Number = Number;
const $Array = Array;
const $Object = Object;
const $Boolean = Boolean;
const $JSON = JSON;
const $Date = Date;
const $Math = Math;
const $RegExp = RegExp;
const $Promise = Promise;
const $Node = Node;
const $parseInt = parseInt;
const $isNaN = isNaN;
const $structuredClone = structuredClone;
const $setTimeout = setTimeout;
const $IntersectionObserver = IntersectionObserver;

const regexText = /\{\{\s*(((CALC|LENGTH|UPPER|LOWER|DATE)\(\s*[\w\.\s\+\-\*\/\,\s\/\\:]+\s*\))|[\w\.]+)\s*\}\}/i;
const regexForVal0 = /^\(?\s*(\w+)/;
const regexForVal1 = /\,\s*(\w+)/;
const regexForVal2 = /\s+([\w\.]+)\s*$/i; // (val0, val1) in [VAL2]
const regexCompare = /\s*[\!\>\<\=]+\=*\s*/; // A [==] B / A [>=] B / A [>] B
const regexCalc = /([\w\.]+)\s*([\+\-\*\/\%])\s*([\d\.]+)/; // A [+] B / A [-] B / A [*] B
const regex_css_class = /\.([\w_-]+)?/gi;
const regex_css_id = /\#([\w_-]+)?/i;
const regex_css_tag = /^[\w-]+/i;

const tagPath = ":path";
const tagFor = ":for";
const tagIf = ":if";
const tagElseIf = ":else-if";
const tagElif = ":elif";
const tagElse = ":else";
const tagModel = ":model";
const tagHtml = ":html";
const tagKey = ":key";

const _add = "add";
const _animation = "animation";
const _attributes = "attributes";
const _charAt = "charAt";
const _childNodes = "childNodes";
const _children = "children";
const _class = "class";
const _classList = "classList";
const _createDocumentFragment = "createDocumentFragment";
const _createElement = "createElement";
const _createTextNode = "createTextNode";
const _data = "data";
const _effect = "effect";
const _ELEMENT_NODE = "ELEMENT_NODE";
const _floor = "floor";
const _forEach = "forEach";
const _from = "from";
const _get = "get";
const _getAttribute = "getAttribute";
const _has = "has";
const _head = "head";
const _hide = "hide";
const _html = "html";
const _id = "id";
const _indexOf = "indexOf";
const _innerHTML = "innerHTML";
const _isArray = "isArray";
const _join = "join";
const _keys = "keys";
const _lazyload = "lazyload";
const _length = "length";
const _toLowerCase = "toLowerCase";
const _map = "map";
const _mask = "mask";
const _match = "match";
const _next = "next";
const _nodeType = "nodeType";
const _now = "now";
const _observe = "observe";
const _parentElement = "parentElement";
const _parse = "parse";
const _props = "props";
const _push = "push";
const _querySelectorAll = "querySelectorAll";
const _random = "random";
const _removeAttribute = "removeAttribute";
const _replace = "replace";
const _script = "script";
const _setAttribute = "setAttribute";
const _set = "set";
const _shift = "shift";
const _show = "show";
const _slice = "slice";
const _splice = "splice";
const _split = "split";
const _src = "src";
const _startsWith = "startsWith";
const _stringify = "stringify";
const _style = "style";
const _tag = "tag";
const _tagName = "tagName";
const _temp = "temp";
const _test = "test";
const _TEXT_NODE = "TEXT_NODE";
const _textContent = "textContent";
const _toString = "toString";
const _toUpperCase = "toUpperCase";
const _trim = "trim";
const _unobserve = "unobserve";
const _value = "value";
const copyright = `QuickUI\nGitHub: https://github.com/pardnchiu/QuickUI\nCreator: Pardn Chiu\nLicense: MIT`;
const copyright_style = `line-height: 1.75rem; font-size: 0.875rem;`;

const prop_if_else = {
  [tagIf]: null,
  [tagElseIf]: null,
  [tagElif]: null,
  [tagElse]: null,
};
const prop_html: Record<string, string> = {
  ":id": "id",
  ":src": _src,
  ":alt": "alt",
  ":href": "href",
  tagHtml: "innerHTML",
};

// ! 1.*.* 版本中移除
const prop_css: Record<string, string> = {
  ":margin": "margin",
  ":padding": "padding",
  ":border": "border",
  ":border-radius": "borderRadius",
  ":outline": "outline",
  ":box-sahdow": "boxShadow",
  ":background-image": "backgroundImage",
  ":background-attachment": "backgroundAttachment",
  ":background-blend-mode": "backgroundBlendMode",
  ":background-clip": "backgroundClip",
  ":background-origin": "backgroundOrigin",
  ":background-position": "backgroundPosition",
  ":background-position-x": "backgroundPositionX",
  ":background-position-y": "backgroundPositionY",
  ":background-repeat": "backgroundRepeat",
  ":background-size": "backgroundSize",
  ":background-color": "backgroundColor",
  ":color": "color",

  // ! 1.*.* 版本移除
  ":bg-image": "backgroundImage",
  ":bg-attachment": "backgroundAttachment",
  ":bg-blend-mode": "backgroundBlendMode",
  ":bg-clip": "backgroundClip",
  ":bg-origin": "backgroundOrigin",
  ":bg-position": "backgroundPosition",
  ":bg-position-x": "backgroundPositionX",
  ":bg-position-y": "backgroundPositionY",
  ":bg-repeat": "backgroundRepeat",
  ":bg-size": "backgroundSize",
  ":bg-color": "backgroundColor",
  ":borderRadius": "borderRadius",
  ":boxSahdow": "boxShadow",
  ":backgroundImage": "backgroundImage",
  ":backgroundAttachment": "backgroundAttachment",
  ":backgroundBlendMode": "backgroundBlendMode",
  ":backgroundClip": "backgroundClip",
  ":backgroundOrigin": "backgroundOrigin",
  ":backgroundPosition": "backgroundPosition",
  ":backgroundPositionX": "backgroundPositionX",
  ":backgroundPositionY": "backgroundPositionY",
  ":backgroundRepeat": "backgroundRepeat",
  ":backgroundSize": "backgroundSize",
  ":backgroundColor": "backgroundColor",
};

const error = {
  notExist: {
    domId: "[Invalid] id: not provided",
    dom: "[Not found] element: does not exist",
    forKey: (expr: string) => `[Not found] :key: "${expr}" not found in item, using it as plain text`,
  },
  invalid: {
    pathWithDirective: "[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element",
    i18nNestedAttr: (value: string) => `[Invalid] i18n: "${value}" nested keys are not supported in attributes, showing raw value`,
    modelNested: (value: string) => `[Invalid] :model: "${value}" nested paths are not supported, only top-level keys`,
  },
  unavailable: {
    pathFetch: (url: string) => `[Unavailable] :path: "${url}" failed to connect`,
  },
  upstream: {
    pathFetch: (url: string, status: number) => `[Upstream] :path: "${url}" responded HTTP ${status}`,
  },
  conflict: {
    notReady: (method: string) => `[Conflict] QUI: not initialized yet, cannot call ${method}()`,
  },
  internal: {
    renderBlock: (kind: string) => `[Internal] QUI: failed to render ${kind} block`,
  },
};

// ! 1.*.* 移除 animation =
$document[_head].appendChild(
  createElement(
    "style",
    `
*[\\:effect="fade-in"],
*[effect="fade-in"] {
    opacity: 0;
    transition: opacity 0.3s ease-in 0s;
}

*[\\:effect="fade-in"].show,
*[effect="fade-in"].show {
    opacity: 1;
}

*[\\:effect="expand"],
*[effect="expand"] {
    min-height: 0;
    height: 0;
    overflow: hidden;
    transition: min-height 0.3s ease-in 0s;
}

*[\\:effect="expand"].show,
*[effect="expand"].show {
    opacity: 1;
}

*[\\:animation="fade-in"],
*[animation="fade-in"] {
    opacity: 0;
    transition: opacity 0.3s ease-in 0s;
}

*[\\:animation="fade-in"].show,
*[animation="fade-in"].show {
    opacity: 1;
}

*[\\:animation="expand"],
*[animation="expand"] {
    min-height: 0;
    height: 0;
    overflow: hidden;
    transition: min-height 0.3s ease-in 0s;
}

*[\\:animation="expand"].show,
*[animation="expand"].show {
    opacity: 1;
}

*[\\:mask="1=true"],
*[mask="true"],
*[\\:mask="1"],
*[mask="1"] {
    position: relative;
}

*[\\:mask="1=true"]::after,
*[mask="true"]::after,
*[\\:mask="1"]::after,
*[mask="1"]::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(to right, #e0e0e0 25%, #f0f0f0, #e0e0e0 75%);
    /* 使用灰色漸層 */
    background-size: 200% 100%;
    /* 背景尺寸兩倍寬度 */
    animation: loading-animation 1.5s infinite alternate;
    /* 來回移動動畫 */
    z-index: 10;
    transition: 0.3s;
}

*[\\:mask="1=true"]::after,
*[mask="true"]::after,
*[\\:mask="1"].show::after,
*[mask="1"].show::after {
    opacity: 0;
}

@keyframes loading-animation {
    0% {
        background-position: -100% 0;
    }

    100% {
        background-position: 100% 0;
    }
}

img[lazyload]:not([lazyload=""]):[effect="circle"] {
    animation: spin 2s ease-in-out infinite;
    width: 1.25rem !important;
    height: 1.25rem !important;
}

img[lazyload]:not([lazyload=""]):not([effect="circle"]) {
    min-width: 1.25rem !important;
    min-height: 1.25rem !important;
    border-radius: 0.625rem !important;
    background: linear-gradient(90deg, #e0e0e0 15%, #f0f0f0, #e0e0e0 85%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

@keyframes shimmer {
    0% {
        background-position: 200% 0;
    }
    100% {
        background-position: -200% 0;
    }
}`,
  ) as Element,
);

const svgLoading = `
data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAwXzI1OTVfMzA1OSkiPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTE2IDEwQzE2IDExLjc3NyAxNS4yMjc1IDEzLjM3MzYgMTQgMTQuNDcyMkMxMi45Mzg1IDE1LjQyMjMgMTEuNTM2NyAxNiAxMCAxNlYyMEMxMS40MjIyIDIwIDEyLjc3NTEgMTkuNzAzMSAxNCAxOS4xNjc5QzE3LjUzMTggMTcuNjI0OCAyMCAxNC4xMDA2IDIwIDEwQzIwIDUuODk5MzYgMTcuNTMxOCAyLjM3NTIgMTQgMC44MzIwODdDMTIuNzc1MSAwLjI5Njg5NSAxMS40MjIyIDAgMTAgMFY0QzExLjUzNjcgNCAxMi45Mzg1IDQuNTc3NzEgMTQgNS41Mjc3OUMxNS4yMjc1IDYuNjI2NDMgMTYgOC4yMjMgMTYgMTBaIiBmaWxsPSIjMzQ5OERCIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNNCAxMEM0IDExLjc3NyA0Ljc3MjUgMTMuMzczNiA2IDE0LjQ3MjJDNy4wNjE1MSAxNS40MjIzIDguNDYzMjkgMTYgMTAgMTZWMjBDOC41Nzc3OSAyMCA3LjIyNDkyIDE5LjcwMzEgNiAxOS4xNjc5QzIuNDY4MTkgMTcuNjI0OCAwIDE0LjEwMDYgMCAxMEMwIDUuODk5MzYgMi40NjgxOSAyLjM3NTIgNiAwLjgzMjA4N0M3LjIyNDkyIDAuMjk2ODk1IDguNTc3NzkgMCAxMCAwVjRDOC40NjMyOSA0IDcuMDYxNTEgNC41Nzc3MSA2IDUuNTI3NzlDNC43NzI1IDYuNjI2NDMgNCA4LjIyMyA0IDEwWiIgZmlsbD0iI0Q5RDlEOSIvPgo8L2c+CjxkZWZzPgo8Y2xpcFBhdGggaWQ9ImNsaXAwXzI1OTVfMzA1OSI+CjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0id2hpdGUiLz4KPC9jbGlwUGF0aD4KPC9kZWZzPgo8L3N2Zz4K
`;
const gifEmpty = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20px' height='20px'/%3E";

document.addEventListener("DOMContentLoaded", (_) => {
  console.log("%c" + copyright, copyright_style);
});
