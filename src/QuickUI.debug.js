"use strict";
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
const regexDot = /\./;
const tagPath = ":path";
const tagFor = ":for";
const tagIf = ":if";
const tagElseIf = ":else-if";
const tagElif = ":elif";
const tagElse = ":else";
const tagModel = ":model";
const tagHtml = ":html";
const tagKey = ":key";
const prop_if_else = {
    [tagIf]: null,
    [tagElseIf]: null,
    [tagElif]: null,
    [tagElse]: null,
};
const error = {
    notExist: {
        domId: "[Invalid] id: not provided",
        dom: "[Not found] element: does not exist",
        forKey: (expr) => `[Not found] :key: "${expr}" not found in item, using it as plain text`,
    },
    invalid: {
        pathWithDirective: "[Invalid] :path: cannot be on the same element as :for / :if / :else-if / :elif / :else, move it to a child element",
        i18nNestedAttr: (value) => `[Invalid] i18n: "${value}" nested keys are not supported in attributes, showing raw value`,
        modelNested: (value) => `[Invalid] :model: "${value}" nested paths are not supported, only top-level keys`,
    },
    unavailable: {
        pathFetch: (url) => `[Unavailable] :path: "${url}" failed to connect`,
    },
    upstream: {
        pathFetch: (url, status) => `[Upstream] :path: "${url}" responded HTTP ${status}`,
    },
    conflict: {
        notReady: (method) => `[Conflict] QUI: not initialized yet, cannot call ${method}()`,
    },
    internal: {
        renderBlock: (kind) => `[Internal] QUI: failed to render ${kind} block`,
    },
};
const svgLoading = `
data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAwXzI1OTVfMzA1OSkiPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTE2IDEwQzE2IDExLjc3NyAxNS4yMjc1IDEzLjM3MzYgMTQgMTQuNDcyMkMxMi45Mzg1IDE1LjQyMjMgMTEuNTM2NyAxNiAxMCAxNlYyMEMxMS40MjIyIDIwIDEyLjc3NTEgMTkuNzAzMSAxNCAxOS4xNjc5QzE3LjUzMTggMTcuNjI0OCAyMCAxNC4xMDA2IDIwIDEwQzIwIDUuODk5MzYgMTcuNTMxOCAyLjM3NTIgMTQgMC44MzIwODdDMTIuNzc1MSAwLjI5Njg5NSAxMS40MjIyIDAgMTAgMFY0QzExLjUzNjcgNCAxMi45Mzg1IDQuNTc3NzEgMTQgNS41Mjc3OUMxNS4yMjc1IDYuNjI2NDMgMTYgOC4yMjMgMTYgMTBaIiBmaWxsPSIjMzQ5OERCIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNNCAxMEM0IDExLjc3NyA0Ljc3MjUgMTMuMzczNiA2IDE0LjQ3MjJDNy4wNjE1MSAxNS40MjIzIDguNDYzMjkgMTYgMTAgMTZWMjBDOC41Nzc3OSAyMCA3LjIyNDkyIDE5LjcwMzEgNiAxOS4xNjc5QzIuNDY4MTkgMTcuNjI0OCAwIDE0LjEwMDYgMCAxMEMwIDUuODk5MzYgMi40NjgxOSAyLjM3NTIgNiAwLjgzMjA4N0M3LjIyNDkyIDAuMjk2ODk1IDguNTc3NzkgMCAxMCAwVjRDOC40NjMyOSA0IDcuMDYxNTEgNC41Nzc3MSA2IDUuNTI3NzlDNC43NzI1IDYuNjI2NDMgNCA4LjIyMyA0IDEwWiIgZmlsbD0iI0Q5RDlEOSIvPgo8L2c+CjxkZWZzPgo8Y2xpcFBhdGggaWQ9ImNsaXAwXzI1OTVfMzA1OSI+CjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0id2hpdGUiLz4KPC9jbGlwUGF0aD4KPC9kZWZzPgo8L3N2Zz4K
`;
const gifEmpty = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20px' height='20px'/%3E";
document.addEventListener("DOMContentLoaded", (_) => {
    console.log("%cQuickUI\nGitHub: https://github.com/pardnchiu/QuickUI\nCreator: Pardn Chiu\nLicense: MIT", "line-height: 1.75rem; font-size: 0.875rem;");
});
function calc(value0, operator, value1) {
    value0 = Number(value0);
    value1 = Number(value1);
    if (isNaN(value0) || isNaN(value1)) {
        return;
    }
    else if (operator === "+") {
        return value0 + value1;
    }
    else if (operator === "-") {
        return value0 - value1;
    }
    else if (operator === "*") {
        return value0 * value1;
    }
    else if (operator === "/") {
        return value0 / value1;
    }
    else if (operator === "%") {
        return value0 % value1;
    }
    else {
        return value0;
    }
}
async function check200(path, isImg = false) {
    // 先檢查是否可訪問
    try {
        await fetch(path, {
            method: "HEAD",
            mode: "cors", // 明確指定 CORS mode
        });
        // 如果能走到這一步，代表不是跨域問題
        // 那麼再判斷是否 404
        return await realFetch(path, isImg);
    }
    catch (err) {
        throw err;
    }
}
// 實際的 fetch 邏輯
async function realFetch(path, isImg) {
    return new Promise(async (cb, rej) => {
        try {
            const response = await fetch(path);
            if (response.ok) {
                const contentType = response.headers.get("Content-Type");
                if (contentType && contentType.startsWith("image")) {
                    if (contentType == "image/svg+xml" && !isImg) {
                        cb(response);
                        return;
                    }
                    const blob = await response.blob();
                    const img = new Image();
                    const src = URL.createObjectURL(blob);
                    img.src = src;
                    img.crossOrigin = "anonymous";
                    img.onload = (_) => cb({
                        src: src,
                        img: img,
                    });
                    img.onerror = (err) => {
                        URL.revokeObjectURL(src);
                        throw err;
                    };
                }
                else {
                    cb(response);
                }
            }
            else {
                rej(new Error(`HTTP error`));
            }
        }
        catch (err) {
            rej(err);
        }
    });
}
function createElement(tag = "", val0, val1) {
    const css_tag = ((tag.match(/^[\w-]+/i) || [])[0] || "").trim();
    const css_id = ((tag.match(/\#([\w_-]+)?/i) || [])[1] || "").trim();
    const css_class = (regexCssClass.test(tag) ? tag.match(regexCssClass) || [] : []).map((e) => e.replace(/^\./, ""));
    if (css_tag.length < 1) {
        return;
    }
    let dom;
    let isTemp = false;
    if (tag === "temp") {
        isTemp = true;
        dom = document.createDocumentFragment();
    }
    else {
        dom = document.createElement(css_tag);
    }
    if (css_id.length) {
        dom.id = css_id;
    }
    for (let e of css_class) {
        dom.classList.add(e);
    }
    if (val0 == null && val1 != null) {
        [val0, val1] = [val1, null];
    }
    let attribute_value;
    let children_value;
    if (val0 != null && val1 != null) {
        [attribute_value, children_value] = [val0, val1];
    }
    else if (val1 == null) {
        if (typeof val0 === "string" || typeof val0 === "number" || Array.isArray(val0)) {
            children_value = val0;
        }
        else {
            attribute_value = val0;
        }
    }
    else if (val0 == null) {
        return dom;
    }
    if (typeof attribute_value === "object" && attribute_value != null) {
        for (const e in attribute_value) {
            if (!attribute_value["hasOwnProperty"](e)) {
                continue;
            }
            const value = attribute_value[e];
            if (["value", "innerText", "innerHTML", "textContent", "contentEditable"].indexOf(e) != -1) {
                dom[e] = value;
            }
            else if (["color", "backgroundColor", "width", "height", "display", "float"].indexOf(e) != -1) {
                dom.style[e] = value;
            }
            else if (value != null) {
                dom.setAttribute(e, value);
            }
        }
    }
    if (children_value != null) {
        const is_string = typeof children_value === "string";
        const is_number = typeof children_value === "number";
        const is_array = Array.isArray(children_value);
        if (is_string || is_number) {
            const value = children_value;
            const is_img = css_tag === "img";
            const is_source = css_tag === "source";
            if (is_img || is_source) {
                dom.src = value;
            }
            else if (isTemp) {
                dom.appendChild(document.createTextNode(children_value));
            }
            else {
                dom.innerHTML = value;
            }
        }
        else if (is_array) {
            for (let e of children_value) {
                const is_string = typeof e === "string";
                const is_number = typeof e === "number";
                const is_element = e instanceof Node;
                if (is_string || is_number) {
                    dom.appendChild(document.createTextNode(String(e)));
                }
                else if (is_element) {
                    dom.appendChild(e);
                }
            }
        }
    }
    return dom;
}
window._ = createElement;
function createReactiveObject(obj, path, callback) {
    // 遞迴代理巢狀物件
    return new Proxy(obj, {
        get(target, property, receiver) {
            const value = Reflect.get(target, property, receiver);
            const newPath = path ? `${path}.${property.toString()}` : property.toString();
            // 如果屬性是物件，遞迴代理，讓子項目也能偵測變化
            if (typeof value === "object" && value !== null) {
                return createReactiveObject(value, newPath, callback); // 遞迴代理巢狀物件
            }
            return value;
        },
        set(target, property, newValue, receiver) {
            const oldValue = target[property];
            const result = Reflect.set(target, property, newValue, receiver);
            const newPath = path ? `${path}.${property.toString()}` : property.toString();
            // 如果新值不同於舊值，則觸發回調
            if (oldValue !== newValue) {
                callback(newPath, newValue, oldValue);
            }
            return result;
        },
    });
}
function dateFormat(num, format = "yyyy/MM/DD (ddd) HH:mm:ss") {
    const date = new Date(num * 1000);
    const y = String(date.getFullYear());
    const M = String(date.getMonth() + 1);
    const D = String(date.getDate());
    const d = String(date.getDay());
    const H = String(date.getHours());
    const m = String(date.getMinutes());
    const s = String(date.getSeconds());
    const ms = String(date.getMilliseconds());
    let map = {
        YYYY: y,
        yyyy: y,
        YY: y.slice(-2),
        yy: y.slice(-2),
        Y: y.slice(-2),
        y: y.slice(-2),
        M: M,
        MM: ("0" + M).slice(-2),
        D: D,
        DD: ("0" + D).slice(-2),
        d: d,
        dd: ("0" + d).slice(-2),
        H: H,
        HH: ("0" + H).slice(-2),
        h: String(parseInt(H) % 12 || 12),
        hh: ("0" + (parseInt(H) % 12 || 12)).slice(-2),
        m: m,
        mm: ("0" + m).slice(-2),
        s: s,
        ss: ("0" + s).slice(-2),
        SSS: ("00" + ms).slice(-3),
        a: parseInt(H) >= 12 ? "pm" : "am",
        A: parseInt(H) >= 12 ? "PM" : "AM",
    };
    const isZh = /zh/.test(navigator.language || "");
    const dayMap = isZh
        ? ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"]
        : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    map.ddd = dayMap[parseInt(d)].slice(0, 3);
    map.dddd = dayMap[parseInt(d)];
    return format.replace(/YYYY|YY|Y|yyyy|yy|y|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|SSS|a|A|ddd|dddd/g, (e) => map[e]);
}
function getCamelString(text) {
    // 使用正則表達式將連字符轉換為空格
    let spacedStr = text.toString().replace(/^\:/g, "").replace(/-+/g, " ");
    // 將每個單詞的首字母轉換為大寫
    let camelCaseStr = spacedStr.replace(/(?:^\w|[A-Z]|\b\w)/g, function (word, index) {
        return index === 0 ? word.toLowerCase() : word.toUpperCase();
    });
    // 移除空格
    return camelCaseStr.replace(/\s+/g, "");
}
function getElement(text) {
    if (text.startsWith("#")) {
        return document.getElementById(text.substring(1));
    }
    else if (/[\.\[\]]/.test(text)) {
        return document.querySelector(text);
    }
    return document.getElementById(text) || document.querySelector(text);
}
window.$ = getElement;
function getElementAttributes(dom) {
    return [...dom.attributes].reduce((acc, e) => {
        acc[e.name] = e.value.trim();
        return acc;
    }, {});
}
let unique_id_map = new Map();
function getUniqueID(length) {
    const char = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    const len = char.length;
    let result = "";
    do {
        result = Array.from({ length }, (_) => char.charAt(Math.floor(Math.random() * len))).join("");
    } while (unique_id_map.has(result));
    unique_id_map.set(result, 1);
    return result;
}
// * 渲染成 HTML
function htmlParser(input) {
    const origin = input.trim();
    const result = parseToObject(origin);
    const element = parseToHTML(result);
    return element;
}
function parseToObject(input) {
    const result = [];
    let i = 0;
    while (i < input.length) {
        const htmlTag = parseTagWithIdAndClass(input, i);
        const htmlTagExist = htmlTag != null && htmlTag && htmlTag?.tag.length;
        if (htmlTagExist) {
            i = htmlTag.next;
            let model = {
                tag: htmlTag.tag,
                id: htmlTag.id,
                class: htmlTag.class,
                attributes: {},
            };
            if (!htmlTag.config || i >= input.length) {
                result.push(model);
                continue;
            }
            if (input[i] === "\(") {
                const attribute = parseAttributes(input, i);
                model.attributes = attribute.value;
                i = attribute.next;
            }
            if (input[i] === "\[") {
                const children = parseChildren(input, i);
                if (children.value.length > 0) {
                    model.children = children.value;
                }
                i = children.next;
            }
            result.push(model);
        }
        const text = parseQuotedString(input, i);
        const textExist = text.value != null;
        if (textExist) {
            result.push(text.value);
            i = text.next;
        }
        i++;
    }
    return result;
}
// 將解析後的物件結構轉換成 HTML 字串
function parseToHTML(result) {
    const temp = createElement("temp");
    if (!Array.isArray(result)) {
        return temp;
    }
    for (let e of result) {
        if (result == null) {
            continue;
        }
        const tag = e.tag + (e.id == null ? "" : "#" + e.id) + (e.class == null ? "" : "." + e.class.replace(/\s/g, "."));
        const dom = typeof e === "string" ? document.createTextNode(e) : createElement(tag, e.attributes || {});
        if (dom == null) {
            continue;
        }
        if (typeof e !== "string") {
            dom.appendChild(parseToHTML(e.children));
            temp.appendChild(dom);
        }
        else {
            let elm = document.createElement("section");
            elm.innerHTML = e;
            for (let a of [...elm.childNodes]) {
                if (a.nodeType === Node.TEXT_NODE) {
                    const textContent = String(a.nodeValue).trim();
                    const dom = document.createTextNode(textContent);
                    temp.appendChild(dom);
                }
                else {
                    temp.appendChild(a);
                }
            }
        }
    }
    return temp;
}
// 修改 parseTagWithIdAndClass 函數來處理兩種語法
function parseTagWithIdAndClass(input, startIndex) {
    let i = startIndex;
    let tag = "";
    let id = "";
    let className = "";
    let classList = [];
    let is_id = false;
    let is_class = false;
    if (input[i] === '"' || i >= input.length) {
        return {
            tag: tag.trim(),
            id: id || null,
            class: className || null,
            next: i,
            config: false,
        };
    }
    while (i < input.length) {
        if (/[\s\,]/.test(input[i]) && !/\n/.test(input[i])) {
            i++;
        }
        if (input[i] == null) {
            return {
                tag: tag.trim(),
                id: id || null,
                class: className || null,
                next: i,
                config: false,
            };
        }
        else if (regexNameChar.test(input[i]) && !is_id && !is_class) {
            tag += input[i];
            i++;
        }
        else if (input[i] === "#") {
            is_id = true;
            i++;
        }
        else if (is_id && regexNameChar.test(input[i])) {
            id += input[i];
            i++;
        }
        else if (input[i] === ".") {
            is_id = false;
            is_class = true;
            i++;
            let str = "";
            let j = i;
            while (regexNameChar.test(input[j])) {
                str += input[j];
                j++;
            }
            is_class = false;
            classList.push(str);
            className = classList.join(" ");
            i = j;
        }
        else if (/[\n\"\(\[]/.test(input[i])) {
            return {
                tag: tag.trim(),
                id: id || null,
                class: className || null,
                next: i,
                config: true,
            };
        }
        else {
            i++;
        }
    }
    return {
        tag: tag.trim(),
        id: id || null,
        class: className || null,
        next: i,
        config: false,
    };
}
function parseQuotedString(input, startIndex) {
    let i = startIndex;
    let result = "";
    if (input[i] !== '"') {
        return {
            value: result,
            next: i,
        };
    }
    // * 略過第一個 "
    i++;
    while (i < input.length) {
        // * 略過空白
        if (regexSpace.test(input[i])) {
            i++;
        }
        else if (input[i] !== '"') {
            result += input[i];
            i++;
        }
        else {
            break;
        }
    }
    // * 略過最後一個 "
    i++;
    return {
        value: result,
        next: i,
    };
}
function parseAttributes(input, startIndex) {
    let i = startIndex;
    let record = {};
    let key = "";
    if (input[i] !== "\(") {
        return {};
    }
    // * 略過第一個 (
    i++;
    while (i < input.length) {
        // * 略過空白
        if (/[\s\:]/.test(input[i])) {
            i++;
        }
        else if (/\"/.test(input[i])) {
            const result = parseQuotedString(input, i);
            record[key] = result.value;
            key = "";
            i = result.next;
        }
        else if (regexNameChar.test(input[i])) {
            key += input[i];
            i++;
        }
        else if (input[i] === "\)" && input[i - 1] !== "\\") {
            break;
        }
        else {
            i++;
        }
    }
    // * 略過最後一個 (
    i++;
    if (regexSpace.test(input[i])) {
        i++;
    }
    return {
        value: record,
        next: i,
    };
}
function parseChildren(input, startIndex) {
    let i = startIndex;
    let result = [];
    let level = 0;
    if (input[i] !== "\[") {
        return {
            value: result,
            next: i + 1,
        };
    }
    // * 略過第一個 (
    i++;
    while (i < input.length) {
        const char = input[i];
        if (char === "[") {
            level++;
        }
        else if (char === "]") {
            if (level === 0) {
                break;
            }
            level--;
        }
        const htmlTag = parseTagWithIdAndClass(input, i);
        const htmlTagExist = htmlTag != null && htmlTag && htmlTag?.tag.length;
        if (htmlTagExist) {
            i = htmlTag.next;
            let model = {
                tag: htmlTag.tag,
                id: htmlTag.id,
                class: htmlTag.class,
                attributes: {},
            };
            if (!htmlTag.config || i >= input.length) {
                result.push(model);
                continue;
            }
            if (input[i] === "\(") {
                const attribute = parseAttributes(input, i);
                model.attributes = attribute.value;
                i = attribute.next;
            }
            if (input[i] === "\[") {
                const children = parseChildren(input, i);
                if (children.value.length > 0) {
                    model.children = children.value;
                }
                i = children.next;
            }
            result.push(model);
        }
        const text = parseQuotedString(input, i);
        const textExist = text.value != null;
        if (textExist) {
            result.push(text.value);
            i = text.next;
        }
        i++;
    }
    return {
        value: result,
        next: i,
    };
}
function removeEmptyTextNode(element) {
    return Array.from(element.childNodes).filter((e) => e.nodeType === Node.ELEMENT_NODE ||
        (e.nodeType === Node.TEXT_NODE && e.textContent && e.textContent.trim().length > 0));
}
let lazyloadListener;
let lazyloadObserver;
function setLazyloadListener() {
    if (lazyloadListener != null) {
        return;
    }
    lazyloadObserver = new IntersectionObserver((entries, _) => {
        const toLoad = [];
        for (let e of entries) {
            const dom = e.target;
            if (!e.isIntersecting) {
                continue;
            }
            lazyloadObserver.unobserve(dom);
            const src = (dom.getAttribute("lazyload") || "").trim();
            if (src.length > 0) {
                toLoad.push({ dom, src });
            }
        }
        // 批量處理圖片載入
        Promise.all(toLoad.map(({ dom, src }) => check200(src, true)
            .then((res) => {
            dom.src = res.src;
        })
            .catch((err) => {
            if ((err instanceof TypeError && err.message.includes("Load failed")) || err instanceof Event) {
                dom.src = src;
            }
            else {
                dom.src = "https://cdn.jsdelivr.net/gh/pardnchiu/PDRenderKit@latest/static/image/404.svg";
            }
        })
            .finally(() => {
            dom.removeAttribute("lazyload");
        })));
    });
    const images = document.body.querySelectorAll("img[lazyload]:not([lazyload=''])");
    for (let e of Array.from(images)) {
        lazyloadObserver.observe(e);
    }
}
let svgListener;
let svgObserver;
function setSvgListener() {
    if (svgListener != null) {
        return;
    }
    svgObserver = new IntersectionObserver(async (entries, _) => {
        for (let e of entries) {
            const dom = e.target;
            if (!e.isIntersecting) {
                continue;
            }
            const src = (dom.getAttribute("src") || "").trim();
            if (src.length < 1) {
                return;
            }
            await check200(src)
                .then((res) => {
                svgObserver.unobserve(dom);
                res
                    .text()
                    .then((txt) => {
                    const elm = createElement("div");
                    elm.innerHTML = txt;
                    const svg = elm.children[0];
                    svg.id = dom.id;
                    dom.classList.forEach((e) => svg.classList.add(e));
                    svg.onclick = dom.onclick;
                    if (dom.parentElement != null) {
                        dom.parentElement.insertBefore(svg, dom);
                    }
                    dom.remove();
                })
                    .catch((err) => {
                    dom.innerHTML = "☒";
                });
            })
                .catch((err) => {
                dom.innerHTML = "☒";
            });
        }
    });
    for (let e of [].slice.call(document.body.querySelectorAll("temp-svg[src]:not([src=''])") || [])) {
        svgObserver.observe(e);
    }
}
// 生命週期回調函數
class Lifecycle {
    // 渲染前的回調
    #beforeRenderCallback;
    // 渲染後的回調
    #renderedCallback;
    // 更新前的回調
    #beforeUpdateCallback;
    // 更新後的回調
    #updatedCallback;
    // 銷毀前的回調
    #beforeDestroyCallback;
    // 銷毀後的回調
    #destroyedCallback;
    // 開始時間
    #startAt;
    // 渲染時間
    #renderSec;
    // 更新計時器
    #updateTimer;
    // 構造函數，初始化生命週期回調
    constructor(body = {}) {
        this.#beforeRenderCallback = body.before_render || void 0;
        this.#renderedCallback = body.rendered || void 0;
        this.#beforeUpdateCallback = body.before_update || void 0;
        this.#updatedCallback = body.updated || void 0;
        this.#beforeDestroyCallback = body.before_destroy || void 0;
        this.#destroyedCallback = body.destroyed || void 0;
    }
    // 執行前置動作
    async #beforeAction(cb) {
        return new Promise((res, _) => {
            res(cb() === false ? false : true);
        });
    }
    // 執行後置動作
    #afterAction(cb, sec) {
        cb(sec);
    }
    // 渲染方法
    async render(cb) {
        // 記錄開始時間
        this.#startAt = Date.now();
        // 執行渲染前的回調（如果存在）
        if (this.#beforeRenderCallback != null && (await this.#beforeAction(this.#beforeRenderCallback)) === false) {
            return;
        }
        // 執行渲染回調
        await cb();
        // 計算渲染時間
        this.#renderSec = Date.now() - this.#startAt;
        // console.log("render time:", this.#renderSec / 1000);
        // 執行渲染後的回調（如果存在）
        if (this.#renderedCallback == null) {
            return;
        }
        this.#afterAction(this.#renderedCallback, this.#renderSec / 1000);
    }
    // 更新方法
    async update(cb) {
        // 清除之前的更新計時器
        clearTimeout(this.#updateTimer);
        this.#updateTimer = setTimeout(async () => {
            // 記錄開始時間
            this.#startAt = Date.now();
            // 執行更新前的回調（如果存在）
            if (this.#beforeUpdateCallback != null && (await this.#beforeAction(this.#beforeUpdateCallback)) === false) {
                return;
            }
            // 執行更新回調
            await cb();
            // 計算更新時間
            this.#renderSec = Date.now() - this.#startAt;
            // console.log("update time:", this.#renderSec / 1000);
            // 執行更新後的回調（如果存在）
            if (this.#updatedCallback == null) {
                return;
            }
            this.#afterAction(this.#updatedCallback, this.#renderSec / 1000);
        }, 0);
    }
    // 銷毀方法
    async destroy(cb) {
        // 記錄開始時間
        this.#startAt = Date.now();
        // 執行銷毀前的回調（如果存在）
        if (this.#beforeDestroyCallback != null && (await this.#beforeAction(this.#beforeDestroyCallback)) === false) {
            return;
        }
        // 執行銷毀回調
        await cb();
        // 計算銷毀時間
        this.#renderSec = Date.now() - this.#startAt;
        // console.log("destroy time:", this.#renderSec / 1000);
        // 執行銷毀後的回調（如果存在）
        if (this.#destroyedCallback == null) {
            return;
        }
        // 執行銷毀後的回調（如果存在）
        this.#afterAction(this.#destroyedCallback, this.#renderSec / 1000);
    }
}
class QUI {
    element;
    data = {};
    event = {};
    #isInit = true;
    #lifecycle = null;
    // NOTE: 需重新渲染的 key
    #bindingKeys = new Set();
    // NOTE: 有綁定資料與最後一次渲染狀態，用於更新時比較
    #bindingBlocks = new Set();
    // NOTE: 與 key 相關的區塊
    #bindingBlocksMap = new Map();
    get body() {
        return this.element;
    }
    constructor(config) {
        const id = String(config.id || "").trim();
        const renderText = typeof config.render == "function" ? config.render() : null;
        let rootElement = ((_) => {
            if (id.length < 1) {
                if (renderText != null) {
                    const uuid = getUniqueID(64);
                    const section = document.createElement("section");
                    section.id = uuid;
                    section.classList.add("QUIFragment");
                    section.appendChild(htmlParser(renderText));
                    return section;
                }
                else {
                    console.error(error.notExist.domId);
                    return null;
                }
            }
            else {
                return document.getElementById(id);
            }
        })();
        if (rootElement == null) {
            console.error(error.notExist.dom);
            return;
        }
        this.#init(config, rootElement, renderText);
    }
    async #init(config, rootElement, renderText) {
        const dic = await this.#i18nDic(config);
        this.element = rootElement;
        this.data =
            (config.once ?? false)
                ? dic
                : createReactiveObject(dic, "", (path) => {
                    // TODO: 先暫時只紀錄第一層的 key
                    this.#bindingKeys.add(String(path).split(".")[0]);
                    this.#lifecycle?.update(() => this.#updateVdom(false));
                });
        this.event = config.event || {};
        const option = config.option || {};
        if (option.svg !== false) {
            setSvgListener();
        }
        if (option.lazyload !== false) {
            setLazyloadListener();
        }
        const when = config.when || {};
        this.#lifecycle = new Lifecycle({
            before_render: when.before_render,
            rendered: when.rendered,
            before_update: when.before_update,
            updated: when.updated,
            before_destroy: when.before_destroy,
            destroyed: when.destroyed,
        });
        this.#lifecycle.render(async () => {
            // NOTE: 以模板語法取代原始 dom
            if (renderText != null) {
                const temp = document.createDocumentFragment();
                temp.appendChild(htmlParser(renderText));
                rootElement.replaceChildren(temp);
            }
            await this.#importPathTemplates(rootElement);
            this.#scanAttrs(rootElement);
            this.#scanNodes(rootElement);
            for (const block of this.#bindingBlocks) {
                const keys = block.kind === "for" ? [block.source, ...block.itemBaseKeys] : [...block.baseKeys];
                for (const key of keys) {
                    const set = this.#bindingBlocksMap.get(key) ?? new Set();
                    set.add(block);
                    this.#bindingBlocksMap.set(key, set);
                }
            }
            await this.#updateVdom(true);
            this.#isInit = false;
        });
    }
    async #i18nDic(config = {}) {
        let data = config.data || {};
        // 初始化 i18n，檢查是否為物件
        if (typeof config.i18n === "object" && config.i18n != null) {
            const i18n = config.i18n;
            data.quickui_i18n = {};
            for (const [key, value] of Object.entries(i18n)) {
                if (typeof value === "string" && value.trim().length > 0) {
                    // 若子項目為字串，透過 fetch 讀取檔案
                    try {
                        const response = await fetch(value.trim());
                        data.quickui_i18n[key] = response.ok ? await response.json() : {};
                    }
                    catch {
                        // 若讀取失敗，設置為空記錄
                        data.quickui_i18n[key] = {};
                    }
                }
                else {
                    // 若子項目非字串，直接設定
                    data.quickui_i18n[key] = value;
                }
            }
        }
        else {
            // 若無效格式，設置為空記錄
            data.quickui_i18n = {};
        }
        // 設置當前語言
        data.quickui_i18nLang = config.i18nLang || "en";
        return data;
    }
    async #importPathTemplates(rootElement) {
        const directives = [tagFor, tagIf, tagElseIf, tagElif, tagElse];
        // * 檢查父元素群是否有 {:for/:if}
        const inDirectiveBlock = (element) => {
            for (let e = element.parentElement; e != null && e !== rootElement; e = e.parentElement) {
                if (directives.some((name) => e.hasAttribute(name))) {
                    return true;
                }
            }
            return false;
        };
        for (;;) {
            const temps = Array.from(rootElement.querySelectorAll("temp"));
            for (const e of temps) {
                // NOTE: 不靜默略過不支援 {:if/:for} + :path 同一個元素的錯誤
                if (e.hasAttribute(tagPath) && directives.some((name) => e.hasAttribute(name))) {
                    console.error(error.invalid.pathWithDirective, e);
                    e.removeAttribute(tagPath);
                }
            }
            // NOTE: 父元素有 {:for/:if} 暫不渲染子內容
            const target = temps.find((e) => e.hasAttribute(tagPath) && !inDirectiveBlock(e));
            if (target == null) {
                return;
            }
            const value = target.getAttribute(tagPath) || "";
            const url = String(this.#getDataValue(value, this.data) ?? value).trim();
            if (url.length < 1) {
                target.removeAttribute(tagPath);
                continue;
            }
            const response = await fetch(url).catch(() => null);
            if (response?.ok !== true) {
                console.error(response == null ? error.unavailable.pathFetch(url) : error.upstream.pathFetch(url, response.status));
                target.remove();
                continue;
            }
            const text = await response.text();
            const box = document.createElement("div");
            box.innerHTML = text;
            target.replaceWith(...Array.from(box.childNodes));
        }
    }
    // NOTE: 收集元素的綁定屬性為屬性區塊
    #scanAttrs(targetElement) {
        const props = {};
        for (const attr of Array.from(targetElement.attributes)) {
            const value = attr.value.trim();
            if (this.#isSyntax(attr.name) || value.startsWith("i18n.")) {
                props[attr.name] = value;
            }
        }
        if (Object.keys(props).length < 1) {
            return;
        }
        const keys = new Set();
        for (const [name, value] of Object.entries(props)) {
            for (const key of this.#attrBaseKeys(name, value)) {
                keys.add(key);
            }
        }
        this.#bindingBlocks.add({
            kind: "attr",
            element: targetElement,
            props,
            baseKeys: keys,
            values: {},
        });
    }
    #isSyntax(key) {
        return key.startsWith(":") || key.startsWith("q-") || key.startsWith("@") || key.startsWith("qe-");
    }
    #scanNodes(rootElement) {
        const elseTags = [tagElseIf, tagElif, tagElse];
        const nodes = Array.from(rootElement.childNodes);
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            // NOTE: {{ 替換文字 }}
            if (node.nodeType === Node.TEXT_NODE) {
                const template = node.textContent || "";
                if (regexText.test(template)) {
                    this.#bindingBlocks.add({
                        kind: "text",
                        node: node,
                        template,
                        baseKeys: this.#baseKeysOf([node]),
                        value: null,
                    });
                }
                continue;
            }
            if (!(node instanceof Element)) {
                continue;
            }
            // NOTE: :for
            if (node.hasAttribute(tagFor)) {
                const valFor = node.getAttribute(tagFor) || "";
                const start = document.createComment(tagFor);
                const end = document.createComment("/" + tagFor);
                const template = node.cloneNode(true);
                template.removeAttribute(tagFor);
                node.replaceWith(start, end);
                const val2 = (valFor.match(regexForVal2) || [])[1] || "";
                const itemBaseKeys = this.#baseKeysOf([template]);
                const val0 = (valFor.match(regexForVal0) || [])[1] || "";
                const val1 = (valFor.match(regexForVal1) || [])[1];
                itemBaseKeys.delete(val0);
                if (val1) {
                    itemBaseKeys.delete(val1);
                }
                this.#bindingBlocks.add({
                    kind: "for",
                    start,
                    end,
                    template,
                    val0,
                    val1,
                    val2,
                    keyExpr: node.getAttribute(tagKey) || "",
                    source: val2.split(".")[0],
                    itemBaseKeys,
                    items: [],
                    version: 0,
                });
                continue;
            }
            // NOTE: :if/:else-if/:elif/:else
            if (node.hasAttribute(tagIf)) {
                const group = [node];
                for (let j = i + 1; j < nodes.length; j++) {
                    const next = nodes[j];
                    if (next.nodeType === Node.COMMENT_NODE || (next.nodeType === Node.TEXT_NODE && !(next.textContent || "").trim())) {
                        continue;
                    }
                    if (next instanceof Element && elseTags.some((name) => next.hasAttribute(name))) {
                        group.push(next);
                        i = j;
                        continue;
                    }
                    break;
                }
                const start = document.createComment(tagIf);
                const end = document.createComment("/" + tagIf);
                node.before(start, end);
                const templates = group.map((e) => e.cloneNode(true));
                for (const e of group) {
                    e.remove();
                }
                this.#bindingBlocks.add({
                    kind: "if",
                    start,
                    end,
                    templates,
                    baseKeys: this.#baseKeysOf(templates),
                    nodes: [],
                    version: 0,
                });
                continue;
            }
            // NOTE: 移除未使用得 :else-if/:elif/:else
            for (const name of elseTags) {
                node.removeAttribute(name);
            }
            // NOTE: 遞迴掃描子節點
            this.#scanAttrs(node);
            this.#scanNodes(node);
        }
    }
    #baseKeysOf(childNodes) {
        const keys = new Set();
        for (const node of childNodes) {
            this.#trackBaseKeys(node, keys, new Set());
        }
        return keys;
    }
    #trackBaseKeys(rootNode, keys, directiveKeys) {
        const append = (key, directiveKeys) => {
            if (key && !directiveKeys.has(key)) {
                keys.add(key);
            }
        };
        if (rootNode.nodeType === Node.TEXT_NODE) {
            const text = rootNode.textContent || "";
            if (regexText.test(text)) {
                for (const key of this.#expressionBaseKeys(text)) {
                    append(key, directiveKeys);
                }
            }
            return;
        }
        // NOTE: 註解等非 Element 節點沒有屬性與子節點
        if (!(rootNode instanceof Element)) {
            return;
        }
        // NOTE: loopKeys 記錄 :for 的項目名與索引名，傳給此元素的屬性與子節點，用於排除區域變數
        let loopKeys = directiveKeys;
        const valFor = rootNode.getAttribute(tagFor);
        if (valFor != null) {
            for (const key of this.#attrBaseKeys(tagFor, valFor.trim())) {
                append(key, directiveKeys);
            }
            const val0 = (valFor.match(regexForVal0) || [])[1];
            const val1 = (valFor.match(regexForVal1) || [])[1];
            loopKeys = new Set(directiveKeys);
            if (val0) {
                loopKeys.add(val0);
            }
            if (val1) {
                loopKeys.add(val1);
            }
        }
        for (const attr of Array.from(rootNode.attributes)) {
            if (attr.name === tagFor) {
                continue;
            }
            for (const key of this.#attrBaseKeys(attr.name, attr.value.trim())) {
                append(key, loopKeys);
            }
        }
        // NOTE: 巢狀處理子節點
        for (const child of Array.from(rootNode.childNodes)) {
            this.#trackBaseKeys(child, keys, loopKeys);
        }
    }
    #attrBaseKeys(tagName, tagVal) {
        // NOTE: :model 是反向綁定，dom change => data change
        if (tagName.toLowerCase().startsWith(tagModel)) {
            return [];
        }
        // NOTE: :for
        if (tagName === tagFor) {
            return [((tagVal.match(regexForVal2) || [])[1] || "").split(".")[0]];
        }
        // NOTE: :if/:else-if/:elif/:else
        if (tagName === tagIf || tagName === tagElseIf || tagName === tagElif) {
            return [tagVal.split(regexCompare)[0].trim().split(".")[0]];
        }
        if (tagName === tagElse) {
            return [];
        }
        // NOTE: {{ }}
        if (this.#isSyntax(tagName) || tagName === tagPath) {
            return this.#expressionBaseKeys(tagVal);
        }
        if (tagVal.startsWith("i18n.") || regexText.test(tagVal)) {
            return this.#expressionBaseKeys(tagVal);
        }
        return [];
    }
    #expressionBaseKeys(value) {
        // NOTE: {{ }}
        const found = value.match(new RegExp(regexText, "g"));
        const exprs = found ? found.map((e) => ((e.match(regexText) || [])[1] || "").trim()) : [value.trim()];
        const keys = [];
        for (const expr of exprs) {
            // NOTE: i18n
            if (expr.startsWith("i18n.")) {
                keys.push("quickui_i18nLang");
                continue;
            }
            // NOTE: CALC(list.0.price * 2) => list.0.price => list
            const fn = expr.match(/^(?:CALC|LENGTH|UPPER|LOWER|DATE)\(\s*([\w\.]+)/);
            // NOTE: user.name => user.name => user
            const path = fn ? fn[1] : (expr.match(/^([\w\.]+)/) || [])[1];
            if (path) {
                keys.push(path.split(".")[0]);
            }
        }
        return keys;
    }
    // * 透過 vDOM 展開模板並建立實際節點
    async #renderTemplate(templates, scope, root) {
        const wrap = document.createElement("div");
        for (const template of templates) {
            wrap.appendChild(template.cloneNode(true));
        }
        const vdom = new vDOM(wrap);
        vdom.data = root;
        // * `:for` 項目以區域資料渲染
        if (scope != null) {
            for (const child of vdom.children) {
                if (typeof child !== "string") {
                    child.data = scope;
                }
            }
        }
        await vdom.updateChildren();
        return vdom.children.map((child) => (typeof child === "string" ? document.createTextNode(child) : this.#build(child)));
    }
    // * 依 vDOM 建立元素，綁定屬性待子元素建立後再套用
    #build(vdom) {
        const element = document.createElement(vdom.tag);
        const props = Object.entries(vdom.props);
        for (const [key, value] of props) {
            if (!this.#isSyntax(key) && !String(value).startsWith("i18n.")) {
                element.setAttribute(key, value);
            }
        }
        for (const child of vdom.children) {
            element.appendChild(typeof child === "string" ? document.createTextNode(child) : this.#build(child));
        }
        for (const [key, value] of props) {
            if (key === tagKey) {
                continue;
            }
            if (this.#isSyntax(key) || String(value).startsWith("i18n.")) {
                this.#patchProp(element, key, value || "", vdom);
            }
        }
        return element;
    }
    // * 計算 `:for` 新項目，內容未變的項目沿用既有節點，回傳套用函式
    async #planFor(block, root, force) {
        const data = this.#getDataValue(block.val2, root);
        const entries = Array.isArray(data)
            ? data.map((item, index) => [index, item])
            : data != null && typeof data === "object"
                ? Object.entries(data)
                : [];
        const isArray = Array.isArray(data);
        const old = new Map(block.items.map((item) => [item.key, item]));
        const seen = new Map();
        const items = [];
        let keyMissing = false;
        for (const [index, item] of entries) {
            const scope = isArray ? { [block.val0]: item, [block.val2]: data } : { [block.val0]: index, [block.val2]: data };
            if (block.val1) {
                scope[block.val1] = isArray ? index : item;
            }
            // * 以 `:key` 或索引作為項目鍵，重複鍵加上序號
            let rawKey = block.keyExpr ? block.keyExpr.split(".").reduce((value, name) => value?.[name], scope) : index;
            if (rawKey == null) {
                keyMissing = true;
                rawKey = block.keyExpr;
            }
            let key = String(rawKey);
            const count = seen.get(key) || 0;
            seen.set(key, count + 1);
            if (count > 0) {
                key = key + "#" + count;
            }
            // * 以項目內容快照判斷是否需要重新渲染
            const snap = JSON.stringify(isArray && !block.val1 ? item : [index, item]);
            const prev = old.get(key);
            const nodes = !force && prev != null && prev.snap === snap ? prev.nodes : await this.#renderTemplate([block.template], scope, root);
            items.push({ key, snap, nodes });
        }
        if (keyMissing) {
            console.error(error.notExist.forKey(block.keyExpr));
        }
        return () => {
            // * 移除不再使用的節點
            const keep = new Set(items.flatMap((item) => item.nodes));
            for (const item of block.items) {
                for (const node of item.nodes) {
                    if (!keep.has(node)) {
                        node.parentNode?.removeChild(node);
                    }
                }
            }
            // * 依新順序插入，位置正確的節點不移動
            let cursor = block.start;
            for (const item of items) {
                for (const node of item.nodes) {
                    if (cursor.nextSibling !== node) {
                        cursor.parentNode.insertBefore(node, cursor.nextSibling);
                    }
                    cursor = node;
                }
            }
            block.items = items;
        };
    }
    #i18n(key) {
        let value = (this.data.quickui_i18n || {})[this.data.quickui_i18nLang];
        if (value == null) {
            return key;
        }
        for (const segment of key.split(".")) {
            value = value[segment];
            if (value === undefined) {
                break;
            }
        }
        return value !== undefined ? value : key;
    }
    // NOTE: :* 屬性替換
    #attrReplace(block) {
        const vdom = { tag: block.element.tagName.toLowerCase(), data: null };
        for (const [key, value] of Object.entries(block.props)) {
            // * `:key` 不輸出；`:model` 只在初始化時綁定
            if (key === tagKey || (!this.#isInit && key.toLowerCase().startsWith(tagModel))) {
                continue;
            }
            const resolved = value.startsWith("i18n.")
                ? String(this.#i18n(value.replace(regexI18nPrefix, "")))
                : JSON.stringify(this.#getDataValue(value, this.data) ?? value);
            if (block.values[key] === resolved) {
                continue;
            }
            block.values[key] = resolved;
            this.#patchProp(block.element, key, value, vdom);
        }
    }
    // NOTE: {{ }} 內容替換
    #textReplace(block) {
        let value = block.template;
        for (const item of block.template.match(new RegExp(regexText, "g")) || []) {
            const fit = ((item.match(regexText) || [])[1] || "").trim();
            if (fit.length < 1) {
                continue;
            }
            const resolved = fit.startsWith("i18n.") ? this.#i18n(fit.replace(regexI18nPrefix, "")) : this.#getDataValue(fit, this.data);
            if (resolved == null) {
                continue;
            }
            value = value.replace(new RegExp("{{\\s*?" + fit.replace(regexEscape, "\\$1") + "\\s*?}}", "i"), () => String(resolved));
        }
        if (value !== block.value) {
            block.node.textContent = value;
            block.value = value;
        }
    }
    // NOTE: :if/:else-if/:elif/:else 區塊替換
    #directiveReplace(block, nodes) {
        for (const node of block.nodes) {
            node.parentNode?.removeChild(node);
        }
        let cursor = block.start;
        for (const node of nodes) {
            cursor.parentNode.insertBefore(node, cursor.nextSibling);
            cursor = node;
        }
        block.nodes = nodes;
    }
    // * all=true 時全部渲染，用於初始化
    async #updateVdom(renderAll) {
        const changed = this.#bindingKeys;
        this.#bindingKeys = new Set();
        const hit = (keys) => renderAll || [...keys].some((key) => changed.has(key));
        // * 深度複製當前數據供本輪渲染使用
        const root = JSON.parse(JSON.stringify(this.data));
        const jobs = [];
        // * 全部渲染時走全部區塊，否則只取變動根鍵索引到的區塊
        const blocks = renderAll ? this.#bindingBlocks : new Set([...changed].flatMap((key) => [...(this.#bindingBlocksMap.get(key) ?? [])]));
        for (const block of blocks) {
            try {
                // * 項目依賴變動 → 全部重繪；來源資料變動 → 依鍵比對
                if (block.kind === "for") {
                    const force = hit(block.itemBaseKeys);
                    if (force || changed.has(block.source)) {
                        const version = ++block.version;
                        const apply = await this.#planFor(block, root, force);
                        jobs.push([block.kind, () => block.version === version && apply()]);
                    }
                }
                else if (block.kind === "if" && hit(block.baseKeys)) {
                    const version = ++block.version;
                    const nodes = await this.#renderTemplate(block.templates, null, root);
                    jobs.push([block.kind, () => block.version === version && this.#directiveReplace(block, nodes)]);
                }
                else if (block.kind === "text" && hit(block.baseKeys)) {
                    jobs.push([block.kind, () => this.#textReplace(block)]);
                }
                else if (block.kind === "attr" && hit(block.baseKeys)) {
                    jobs.push([block.kind, () => this.#attrReplace(block)]);
                }
            }
            catch (err) {
                console.error(error.internal.renderBlock(block.kind), err);
            }
        }
        // * 於下一幀一次套用所有變更
        await new Promise((resolve) => requestAnimationFrame(resolve));
        for (const [kind, job] of jobs) {
            try {
                job();
            }
            catch (err) {
                console.error(error.internal.renderBlock(kind), err);
            }
        }
    }
    // * 依據 `props` 屬性渲染 attributes
    #patchProp(element, key, value, vdom) {
        let processedValue = value;
        if (value.startsWith("i18n.")) {
            const i18nKey = value.replace(regexI18nPrefix, "");
            const currentLang = this.data.quickui_i18nLang;
            const translations = this.data.quickui_i18n[currentLang];
            if (i18nKey.includes(".")) {
                console.error(error.invalid.i18nNestedAttr(value));
            }
            else if (translations && translations[i18nKey]) {
                processedValue = translations[i18nKey];
            }
        }
        // * `props` 屬性由 `:@` / `@` 開頭
        // * └── 設置 event
        if (key.startsWith(":@") || key.startsWith("@") || key.startsWith("qe-")) {
            if (!key.startsWith(":@")) {
                const action = this.#getDataValue(processedValue, vdom.data) || processedValue;
                element[key.replace(/^(\@|qe-)/, "on")] = this.event[action];
            }
            element.removeAttribute(key);
        }
        // * `props` 屬性等於 `:model`
        // * └── 設置數據綁定
        else if (key.toLowerCase().startsWith(tagModel)) {
            this.#addInputListener(element, key, processedValue);
        }
        // * `props` 屬性由 `:` 開頭
        // * └── 設置 attributes
        else if (key.startsWith(":") || key.startsWith("q-")) {
            this.#setAttribute(element, key, processedValue, vdom);
        }
        // * 直接設置 attributes
        else {
            element.setAttribute(key, processedValue);
        }
    }
    // * 設置 `props` 屬性等於 `:model`的數據綁定
    #addInputListener(element, key, value) {
        if (!/(input|select|textarea)/i.test(element.tagName)) {
            return;
        }
        if (value.includes(".")) {
            console.error(error.invalid.modelNested(value));
            element.setAttribute(key, value);
            return;
        }
        const is_input = element instanceof HTMLInputElement;
        const is_textarea = element instanceof HTMLTextAreaElement;
        const is_select = element instanceof HTMLSelectElement;
        const type = element.getAttribute("type");
        if (is_input && (type === "checkbox" || type === "radio")) {
            element.addEventListener("change", (e) => {
                this.data[value] = [
                    ...document.body.querySelectorAll("input[name='" + e.target.name + "'][type='" + type + "']:checked"),
                ]
                    .map((e) => e.value)
                    .join(",");
            });
        }
        else if (is_input || is_textarea || is_select) {
            for (const name of is_select ? ["change"] : ["keyup", "change"]) {
                element.addEventListener(name, (e) => {
                    this.data[value] = e.target.value || "";
                });
            }
        }
        element.removeAttribute(key);
    }
    // * 設置 `props` 屬性由 `:` || `q-` 開頭的 attributes
    #setAttribute(element, key, value, vdom) {
        const keyCheck = key.toLowerCase();
        const data_value = this.#getDataValue(value, vdom.data) ?? value;
        const camelKey = getCamelString(key);
        if ((keyCheck === ":lazyload" || keyCheck === "q-lazyload") && value.trim().length > 0) {
            if (this.#isInit) {
                element.src = gifEmpty;
                lazyloadObserver.observe(element);
            }
            else if (element.getAttribute("lazyload") != null) {
                element.src = svgLoading;
                lazyloadObserver.observe(element);
            }
            else {
                // * 不重複讀取
                element.src = data_value;
                return;
            }
        }
        if ((keyCheck === ":html" || keyCheck === "q-html") && value.trim().length > 0) {
            element.innerHTML = data_value;
        }
        else if (keyCheck === tagFor || keyCheck in prop_if_else) {
        }
        else if (keyCheck === ":src" && vdom.tag.toLowerCase() === "temp-svg" && value.trim().length > 0) {
            element.setAttribute("src", data_value);
            svgObserver.observe(element);
        }
        else if (keyCheck === ":src") {
            element.setAttribute("src", data_value);
        }
        else if (camelKey in element.style) {
            element.style[camelKey] = data_value;
        }
        else if ((keyCheck === ":hide" || keyCheck === "q-hide") && Boolean(isNaN(+data_value) ? data_value : +data_value)) {
            element.style.display = "none";
        }
        else {
            element.setAttribute(`${key.replace(/^[\:q]\-?/, "")}`, data_value);
        }
        element.removeAttribute(key);
    }
    // * 從數據對象中獲取指定值，並根據不同格式進行處理
    #getDataValue(value, data) {
        // * 如果值為空，則返回
        if (value.trim().length < 1) {
            return;
        }
        // * 檢查是否為子字符串格式
        const is_sub = regexText.test(value);
        let front = "";
        let tail = "";
        if (is_sub) {
            // * 解析子字符串格式
            front = value.split(regexText)[0] || "";
            tail = value.split(regexText)[4] || "";
            value = value.match(regexText)[1];
        }
        // * 檢查是否為長度計算函式
        const is_length = regexLength.test(value);
        if (is_length) {
            value = value.replace(regexLengthWrap, "");
        }
        // * 檢查是否為計算函式
        const is_calc = regexCalcFn.test(value);
        let operator = "";
        let num = 0;
        if (is_calc) {
            // * 解析計算函式
            value = value.replace(regexCalcWrap, "");
            const fit = value.match(regexCalc);
            value = fit[1];
            operator = fit[2];
            num = +fit[3] || 0;
        }
        // * 檢查是否為大寫或小寫轉換函式
        const is_upper = regexUpper.test(value);
        const is_lower = regexLower.test(value);
        if (is_upper || is_lower) {
            value = value.replace(regexCaseWrap, "");
        }
        // * 檢查是否為日期函式
        const is_date = regexDate.test(value);
        let date_format = "";
        if (is_date) {
            // * 解析日期函式
            value = value.replace(regexDateWrap, "");
            const fit = value.match(regexDateArgs);
            value = fit[1];
            date_format = fit[2];
        }
        // * 從數據對象中獲取目標值，找不到再從內部 data 中獲取
        const lookup = (source) => value.split(".").reduce((target, name) => target?.[name], source);
        let targetVal = lookup(data || this.data);
        if (targetVal == null && data != null && data !== this.data) {
            targetVal = lookup(this.data);
        }
        // * 計算長度
        let len = "";
        if (targetVal != null && targetVal instanceof Object && !Array.isArray(targetVal)) {
            len = String(Object.keys(targetVal).length);
        }
        else if (targetVal != null) {
            len = targetVal.length;
        }
        // * 根據不同格式處理並返回結果
        if (is_sub) {
            if (is_length) {
                return front + len + tail;
            }
            else if (is_calc) {
                targetVal = calc(targetVal, operator, num);
                if (targetVal == null) {
                    return;
                }
            }
            return front + targetVal + tail;
        }
        if (is_length) {
            return len;
        }
        else if (is_calc) {
            targetVal = calc(targetVal, operator, num);
            if (targetVal == null) {
                return;
            }
        }
        else if (is_upper) {
            return targetVal.toUpperCase();
        }
        else if (is_lower) {
            return targetVal.toLowerCase();
        }
        else if (is_date) {
            return dateFormat(+targetVal, date_format);
        }
        return targetVal;
    }
    async fragment() {
        if (this.element == null) {
            console.error(error.conflict.notReady("fragment"));
            return new DocumentFragment();
        }
        await this.#updateVdom(true);
        let fragment = new DocumentFragment();
        for (let e of [...this.element.childNodes]) {
            if (e.nodeType === Node.TEXT_NODE) {
                const textContent = String(e.nodeValue).trim();
                fragment.appendChild(document.createTextNode(textContent));
            }
            else if (e.nodeType !== Node.COMMENT_NODE) {
                fragment.appendChild(e.cloneNode(true));
            }
        }
        return fragment;
    }
    lang(lang) {
        if (this.data.quickui_i18n == null) {
            console.error(error.conflict.notReady("lang"));
            return;
        }
        if (!Object.hasOwn(this.data.quickui_i18n, lang)) {
            return;
        }
        this.data.quickui_i18nLang = lang;
    }
}
window.QUI = QUI;
var _a;
class vDOM {
    tag = "";
    props = {};
    children = [];
    data = null;
    constructor(element) {
        // * 檢查是否為 `<script>` 標籤
        if (element.tagName.toLowerCase() === "script") {
            // * 確認 `<head>` 中是否已存在相同的 `<script>`
            let is_exist = false;
            for (const e of document.head.querySelectorAll("script") || []) {
                if (
                // * `src` 重複
                (element.src != null && e.src === element.src) ||
                    // * `textContent` 重複
                    (element.textContent != null && e.textContent === element.textContent)) {
                    is_exist = true;
                    break;
                }
            }
            // * 沒有重複，將 `<script>` 元素移動到 `<head>`
            if (!is_exist) {
                document.head.appendChild(element);
            }
            this.tag = "script";
        }
        this.tag = element.tagName.toLowerCase();
        this.props = getElementAttributes(element);
        this.children = removeEmptyTextNode(element).map((child) => child.nodeType === Node.ELEMENT_NODE
            ? // * 子元素非文字，循環嵌套
                new _a(child)
            : // * 子元素非文字，循環嵌套
                (child.textContent || "").trim());
    }
    async updateChildren() {
        // * 渲染虛擬 DOM
        this.#updateChildrenBasedOnFor(this);
        this.#updateChildrenBasedOnIf(this);
        await this.#updateChildrenBasedOnPath(this);
        // * 重新解析由 `:path` 插入的項目
        this.#updateChildrenBasedOnFor(this);
        this.#updateChildrenBasedOnIf(this);
        this.#updateVDOM(this);
    }
    // * 依據 `:for` 屬性動態生成子節點
    #updateChildrenBasedOnFor(vdom) {
        let index = 0;
        if (typeof vdom == "string" || vdom.children.length < 1) {
            return;
        }
        while (index < vdom.children.length) {
            const child = vdom.children[index];
            // * 子節點為文字 -> 略過
            if (typeof child == "string" || child == null) {
                index++;
                continue;
            }
            // * 子節點為 vDOM -> 設定 `data`
            else if (child.data == null) {
                child.data = vdom.data;
            }
            // * 屬性 `:for` 不存在 -> 略過
            if (!(tagFor in child.props)) {
                index++;
                continue;
            }
            const valFor = child.props[tagFor];
            const val0 = (valFor.match(regexForVal0) || [])[1];
            const val1 = (valFor.match(regexForVal1) || [])[1];
            const val2 = (valFor.match(regexForVal2) || [])[1];
            let data = this.#getDataValue(val2, vdom.data);
            let children = [];
            // * 移除屬性 `:for`
            delete child.props[tagFor];
            // * val2 是陣列
            if (Array.isArray(data)) {
                data = JSON.parse(JSON.stringify(data));
                for (const childIndex in data) {
                    const child_data = JSON.parse(JSON.stringify(data[+childIndex]));
                    let new_child = structuredClone(child);
                    new_child.data = JSON.parse(JSON.stringify({
                        [val0]: child_data, // * value
                        [val2]: data, // * array
                    }));
                    if (val1 != null) {
                        new_child.data[val1] = +childIndex; // * index
                    }
                    children.push(new_child);
                }
                vdom.children.splice(index, 1, ...children);
                // * 調整索引以跳過新添加的子節點
                index += children.length - 2;
            }
            // * data 存在且為 object
            else if (data != null && typeof data === "object") {
                data = JSON.parse(JSON.stringify(data));
                for (const key in data) {
                    const child_data = JSON.parse(JSON.stringify(data[key]));
                    let new_child = structuredClone(child);
                    new_child.data = JSON.parse(JSON.stringify({
                        [val0]: key, // * key
                        [val1]: child_data, // * value
                        [val2]: data, // * object
                    }));
                    children.push(new_child);
                }
                vdom.children.splice(index, 1, ...children);
                // * 調整索引以跳過新添加的子節點
                index += children.length - 2;
            }
            else {
                index++;
            }
        }
        // * 遞歸處理子節點
        for (let e of vdom.children) {
            this.#updateChildrenBasedOnFor(e);
        }
    }
    // * 依據 `:if` 屬性動態生成子節點
    #updateChildrenBasedOnIf(vdom) {
        let index = 0;
        if (typeof vdom == "string" || vdom.children.length < 1) {
            return;
        }
        while (index < vdom.children.length) {
            const child = vdom.children[index];
            // * 如果子節點是字串
            // * 如果子節點不包含 `:for`
            // * └── 返回
            if (typeof child === "string") {
                index++;
                continue;
            }
            else if (!(tagIf in child.props)) {
                delete child.props[tagElseIf];
                delete child.props[tagElif];
                delete child.props[tagElse];
                index++;
                continue;
            }
            // 初始化下一個節點的索引
            let node_next_index = index + 1;
            let node_next = vdom.children[node_next_index];
            let ary = [index];
            let done = false;
            // 檢查接下來的節點，直到 `done` 為真
            ((_) => {
                if (node_next == null || typeof node_next === "string") {
                    done = true;
                    return;
                }
                const props = node_next.props || {};
                done = (props[tagElseIf] || props[tagElif] || props[tagElse]) == null;
                while (!done) {
                    ary.push(node_next_index);
                    node_next_index += 1;
                    node_next = vdom.children[node_next_index];
                    if (node_next == null || typeof node_next === "string") {
                        done = true;
                        continue;
                    }
                    const props = node_next.props || {};
                    done = (props[tagElseIf] || props[tagElif] || props[tagElse]) == null;
                }
            })();
            let isFit = false;
            let hasElse = false;
            ((_) => {
                for (let node_index of ary) {
                    const node_target = vdom.children[node_index];
                    // 如果目標節點不存在或是字串，直接返回
                    if (node_target == null || typeof node_target == "string") {
                        return;
                    }
                    // 取得目標節點的條件屬性值
                    const attr_value = node_target.props[tagIf] || node_target.props[tagElseIf] || node_target.props[tagElif];
                    const is_else = node_target.props[tagElse] != null;
                    if (is_else) {
                        hasElse = true;
                    }
                    // 如果條件已經成立或當前是`else`，則將此節點標記為無效
                    if (isFit) {
                        return;
                    }
                    else if (is_else) {
                        vdom.children.splice(index, ary.length, node_target);
                    }
                    else if (attr_value != null) {
                        // 分析條件運算
                        const val0 = attr_value.split(regexCompare)[0];
                        const val1 = attr_value.split(regexCompare)[1];
                        const compare = ((attr_value.match(regexCompare) || [])[0] || "").trim();
                        const value = this.#getDataValue(val0, node_target.data);
                        // 如果操作符不存在，直接判斷布林值
                        if (val1 == null && compare.length < 1) {
                            isFit = Boolean(value);
                        }
                        // 如果比較運算子為 `>`，比較數值大小
                        else if (compare === ">") {
                            isFit = (Number(value) || 0) > (Number(val1) || 0);
                        }
                        // 如果比較運算子為 `<`
                        else if (compare === "<") {
                            isFit = (Number(value) || 0) < (Number(val1) || 0);
                        }
                        // 如果比較運算子為 `>=`
                        else if (compare === ">=" || compare === ">==") {
                            isFit = (Number(value) || 0) >= (Number(val1) || 0);
                        }
                        // 如果比較運算子為 `<=`
                        else if (compare === "<=" || compare === "<==") {
                            isFit = (Number(value) || 0) <= (Number(val1) || 0);
                        }
                        // 如果比較運算子為 `==`
                        else if (compare === "==" || compare === "===") {
                            // 如果比較值為 `null`，判斷是否為 `null`
                            if (val1 == "null") {
                                isFit = value == null;
                            }
                            else if (val1 == "true") {
                                isFit = Boolean(value);
                            }
                            else if (val1 == "false") {
                                isFit = !Boolean(value);
                            }
                            else if (val1 == "empty") {
                                isFit = String(value || "").length < 1;
                            }
                            // 數值不為null -> 判斷是否符合
                            else {
                                isFit = String(value || "") == String(val1);
                            }
                        }
                        // 如果比較運算子為 `!=`
                        else if (compare === "!=" || compare === "!==") {
                            // 如果比較值為 `null`，判斷是否不為 `null`
                            if (val1 == "null") {
                                isFit = value != null;
                            }
                            else if (val1 == "true") {
                                isFit = !Boolean(value);
                            }
                            else if (val1 == "false") {
                                isFit = Boolean(value);
                            }
                            else if (val1 == "empty") {
                                isFit = String(value || "").length > 0;
                            }
                            // 如果數值不為 `null`，判斷是否不符合
                            else {
                                isFit = String(value || "") != String(val1);
                            }
                        }
                        if (isFit) {
                            delete node_target.props[tagIf];
                            vdom.children.splice(index, ary.length, node_target);
                            return;
                        }
                    }
                }
            })();
            if (!isFit) {
                if (hasElse) {
                    index++;
                }
                else {
                    vdom.children.splice(index, ary.length);
                }
            }
        }
        for (let e of vdom.children) {
            this.#updateChildrenBasedOnIf(e);
        }
    }
    // * 依據 `:path` 屬性插入子節點
    async #updateChildrenBasedOnPath(vdom) {
        let index = 0;
        if (typeof vdom == "string" || vdom.children.length < 1) {
            return;
        }
        while (index < vdom.children.length) {
            const child = vdom.children[index];
            // * 子節點為文字
            // * 子節點不包含屬性 `:path`
            // * 子節點標籤不為 `temp`
            // * └── 略過
            if (typeof child === "string") {
                index++;
                continue;
            }
            if (!(tagPath in child.props) || child.tag != "temp") {
                index++;
                continue;
            }
            const valPath = child.props[tagPath] || "";
            // * 如果 `data` 不存在
            // * └── 直接取值
            const val = String(this.#getDataValue(valPath, vdom.data) ?? valPath).trim();
            delete child.props[tagPath];
            if (val.length < 1) {
                index++;
                continue;
            }
            const response = await fetch(val).catch(() => null);
            if (response?.ok !== true) {
                console.error(response == null ? error.unavailable.pathFetch(val) : error.upstream.pathFetch(val, response.status));
                vdom.children.splice(index, 1);
                continue;
            }
            const text = await response.text();
            const dom = createElement("div", text).cloneNode(true);
            const vdomNew = new _a(dom);
            vdom.children.splice(index, 1, ...vdomNew.children);
            index += vdomNew.children.length - 2;
            index++;
        }
        for (let e of vdom.children) {
            await this.#updateChildrenBasedOnPath(e);
        }
    }
    // * 新增翻譯方法
    translate(key) {
        const lang = this.data.quickui_i18nLang;
        if (!this.data.quickui_i18n[lang]) {
            return key; // 如果沒有對應的語言資料，返回原始鍵值
        }
        const path = key.split(".");
        let value = this.data.quickui_i18n[lang];
        for (const segment of path) {
            value = value[segment];
            if (value === undefined)
                break;
        }
        return value !== undefined ? value : key; // 如果找不到對應值，返回原始鍵值
    }
    // * 取代內文 `{{ value }}`
    #updateVDOM(vdom) {
        let index = 0;
        if (typeof vdom == "string" || vdom.children.length < 1) {
            return;
        }
        while (index < vdom.children.length) {
            let child = vdom.children[index];
            // * 子節點為文字
            if (typeof child == "string") {
                // * 先處理 i18n 替換
                for (let item of child.match(new RegExp(regexText, "g")) || []) {
                    const val = vdom.children[index] || "";
                    const match = item.match(regexText) || [];
                    if (match.length < 1) {
                        continue;
                    }
                    const fit = match[1] || "";
                    // * 子節點不是 `string`
                    // * `data` 不存在
                    // * └── 略過
                    if (typeof val !== "string" || fit.length < 1) {
                        continue;
                    }
                    // 判斷是否為 i18n 屬性
                    if (fit.startsWith("i18n.")) {
                        const i18nKey = fit.replace(regexI18nPrefix, ""); // 提取鍵值
                        const translatedValue = this.translate(i18nKey); // 使用翻譯方法替換
                        vdom.children[index] = val.replace(new RegExp("{{\\s*?" + fit.replace(regexEscape, "\\$1") + "\\s*?}}", "i"), translatedValue);
                    }
                }
                for (let item of child.match(new RegExp(regexText, "g")) || []) {
                    const val = vdom.children[index] || "";
                    const match = item.match(regexText) || [];
                    // * 未符合 `{{ value }}` 項目
                    // * └── 略過
                    if (match.length < 1) {
                        continue;
                    }
                    const fit = match[1] || "";
                    const value = this.#getDataValue(fit, vdom.data);
                    // * 子節點不是 `string`
                    // * `data` 不存在
                    // * └── 略過
                    if (typeof val !== "string" || fit.length < 1 || value == null) {
                        continue;
                    }
                    vdom.children[index] = val.replace(new RegExp("{{\\s*?" + fit.replace(regexEscape, "\\$1") + "\\s*?}}", "i"), value);
                }
            }
            // * 子節點為 vDOM
            else if (child != null) {
                if (child.data == null) {
                    child.data = vdom.data;
                }
            }
            index++;
        }
        for (let e of vdom.children) {
            this.#updateVDOM(e);
        }
    }
    #getDataValue(value, data) {
        if (value.trim().length < 1) {
            return;
        }
        const is_sub = regexText.test(value);
        let front = "";
        let tail = "";
        if (is_sub) {
            front = value.split(regexText)[0] || "";
            tail = value.split(regexText)[4] || "";
            value = value.match(regexText)[1];
        }
        const is_length = regexLength.test(value);
        if (is_length) {
            value = value.replace(regexLengthWrap, "");
        }
        const is_calc = regexCalcFn.test(value);
        let operator = "";
        let num = 0;
        if (is_calc) {
            value = value.replace(regexCalcWrap, "");
            const fit = value.match(regexCalc);
            value = fit[1];
            operator = fit[2];
            num = +fit[3] || 0;
        }
        const is_upper = regexUpper.test(value);
        const is_lower = regexLower.test(value);
        if (is_upper || is_lower) {
            value = value.replace(regexCaseWrap, "");
        }
        const is_date = regexDate.test(value);
        let date_format = "";
        if (is_date) {
            value = value.replace(regexDateWrap, "");
            const fit = value.match(regexDateArgs);
            value = fit[1];
            date_format = fit[2];
        }
        let keyAry = value.split(regexDot);
        let targetObj = data || this.data;
        let targetKey = keyAry[0];
        let targetVal = targetObj[targetKey];
        keyAry.shift();
        while (keyAry.length > 0) {
            targetObj = targetVal || {};
            targetKey = keyAry[0];
            targetVal = targetObj[targetKey];
            keyAry.shift();
        }
        if (targetVal == null) {
            keyAry = value.split(regexDot);
            targetObj = this.data;
            targetKey = keyAry[0];
            targetVal = targetObj[targetKey];
            keyAry.shift();
            while (keyAry.length > 0) {
                targetObj = targetVal || {};
                targetKey = keyAry[0];
                targetVal = targetObj[targetKey];
                keyAry.shift();
            }
        }
        let len = "";
        if (targetVal != null && targetVal instanceof Object && !Array.isArray(targetVal)) {
            len = String(Object.keys(targetVal).length);
        }
        else if (targetVal != null) {
            len = targetVal.length;
        }
        if (is_sub) {
            if (is_length) {
                return front + len + tail;
            }
            else if (is_calc) {
                targetVal = calc(targetVal, operator, num);
                if (targetVal == null) {
                    return;
                }
            }
            return front + targetVal + tail;
        }
        if (is_length) {
            return len;
        }
        else if (is_calc) {
            targetVal = calc(targetVal, operator, num);
            if (targetVal == null) {
                return;
            }
        }
        else if (is_upper) {
            return targetVal.toUpperCase();
        }
        else if (is_lower) {
            return targetVal.toLowerCase();
        }
        else if (is_date) {
            return dateFormat(+targetVal, date_format);
        }
        return targetVal;
    }
}
_a = vDOM;
