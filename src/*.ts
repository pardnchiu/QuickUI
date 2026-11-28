const regexText = /\{\{\s*(((CALC|LENGTH|UPPER|LOWER|DATE)\(\s*[\w\.\s\+\-\*\/\,\s\/\\:]+\s*\))|[\w\.]+)\s*\}\}/i;
const regexForVal0 = /^\(?\s*(\w+)/;
const regexForVal1 = /\,\s*(\w+)/;
const regexForVal2 = /\s+([\w\.]+)\s*$/i; // (val0, val1) in [VAL2]
const regexCompare = /\s*[\!\>\<\=]+\=*\s*/; // A [==] B / A [>=] B / A [>] B
const regexCalc = /([\w\.]+)\s*([\+\-\*\/\%])\s*([\d\.]+)/; // A [+] B / A [-] B / A [*] B
const regexCssClass = /\.([\w_-]+)?/gi;
const regexEscape = /(\?|\.|\+|\*|\\|\%|\-|\(|\))/g;
const regexDate = /^DATE\([\w\,\-\s\:]*\)$/;
const regexCaseWrap = /^(UPPER|LOWER)\(|\)$/g;
const regexDateArgs = /(\w+),\s*([^\n]+)/;
const regexLengthWrap = /^LENGTH\(|\)$/g;
const regexCalcWrap = /^CALC\(|\)$/g;
const regexDateWrap = /^DATE\(|\)$/g;
const regexLength = /^LENGTH\(.+\)/;
const regexUpper = /^UPPER\(.*\)$/;
const regexLower = /^LOWER\(.*\)$/;
const regexCalcFn = /^CALC\(.*\)$/;
const regexNameChar = /[a-zA-Z0-9_-]/;
const regexI18nPrefix = /^i18n\./;
const regexSpace = /\s/;

const tagPath = ":path";
const tagFor = ":for";
const tagIf = ":if";
const tagElseIf = ":else-if";
const tagElif = ":elif";
const tagElse = ":else";
const tagModel = ":model";
const tagKey = ":key";

const propIfElse = {
  [tagIf]: null,
  [tagElseIf]: null,
  [tagElif]: null,
  [tagElse]: null,
};

const propHtml: Record<string, string> = {
  ":id": "id",
  ":src": "src",
  ":alt": "alt",
  ":href": "href",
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

const svgLoading = `
data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAwXzI1OTVfMzA1OSkiPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTE2IDEwQzE2IDExLjc3NyAxNS4yMjc1IDEzLjM3MzYgMTQgMTQuNDcyMkMxMi45Mzg1IDE1LjQyMjMgMTEuNTM2NyAxNiAxMCAxNlYyMEMxMS40MjIyIDIwIDEyLjc3NTEgMTkuNzAzMSAxNCAxOS4xNjc5QzE3LjUzMTggMTcuNjI0OCAyMCAxNC4xMDA2IDIwIDEwQzIwIDUuODk5MzYgMTcuNTMxOCAyLjM3NTIgMTQgMC44MzIwODdDMTIuNzc1MSAwLjI5Njg5NSAxMS40MjIyIDAgMTAgMFY0QzExLjUzNjcgNCAxMi45Mzg1IDQuNTc3NzEgMTQgNS41Mjc3OUMxNS4yMjc1IDYuNjI2NDMgMTYgOC4yMjMgMTYgMTBaIiBmaWxsPSIjMzQ5OERCIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNNCAxMEM0IDExLjc3NyA0Ljc3MjUgMTMuMzczNiA2IDE0LjQ3MjJDNy4wNjE1MSAxNS40MjIzIDguNDYzMjkgMTYgMTAgMTZWMjBDOC41Nzc3OSAyMCA3LjIyNDkyIDE5LjcwMzEgNiAxOS4xNjc5QzIuNDY4MTkgMTcuNjI0OCAwIDE0LjEwMDYgMCAxMEMwIDUuODk5MzYgMi40NjgxOSAyLjM3NTIgNiAwLjgzMjA4N0M3LjIyNDkyIDAuMjk2ODk1IDguNTc3NzkgMCAxMCAwVjRDOC40NjMyOSA0IDcuMDYxNTEgNC41Nzc3MSA2IDUuNTI3NzlDNC43NzI1IDYuNjI2NDMgNCA4LjIyMyA0IDEwWiIgZmlsbD0iI0Q5RDlEOSIvPgo8L2c+CjxkZWZzPgo8Y2xpcFBhdGggaWQ9ImNsaXAwXzI1OTVfMzA1OSI+CjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0id2hpdGUiLz4KPC9jbGlwUGF0aD4KPC9kZWZzPgo8L3N2Zz4K
`;
const gifEmpty = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20px' height='20px'/%3E";

document.addEventListener("DOMContentLoaded", (_) => {
  console.log("%cQuickUI\nGitHub: https://github.com/pardnchiu/QuickUI\nCreator: Pardn Chiu\nLicense: MIT", "line-height: 1.75rem; font-size: 0.875rem;");
});
