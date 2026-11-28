interface ElementModel {
  tag: string; // HTML 標籤名稱
  id: string | null; // 元素的 ID（如有）
  class: string | null; // 元素的 class（如有）
  attributes: Record<string, string>; // 其他屬性，以鍵值對形式存儲
  children?: (ElementModel | string)[]; // 嵌套的子元素（如有）
}

interface ElementTagModel {
  tag: string; // 已解析的標籤名稱
  id: string | null; // 已解析的 ID
  class: string | null; // 已解析的 class
  next: number; // 解析後下一個開始的索引
  config: boolean;
}

interface ElementChildrenModel {
  value: (ElementModel | string)[]; // 已解析的子元素陣列
  next: number; // 解析後下一個開始的索引
}

interface ElementValueModel {
  value: string; // 已解析的字串值
  next: number; // 解析後下一個開始的索引
}

// * 渲染成 HTML
function htmlParser(input: string): DocumentFragment {
  const origin = input[_trim]();
  const result = parseToObject(origin);
  const element = parseToHTML(result);
  return element;
}

function parseToObject(input: string): (ElementModel | string)[] {
  const result: (ElementModel | string)[] = [];
  let i = 0;

  while (i < input[_length]) {
    const htmlTag = parseTagWithIdAndClass(input, i);
    const htmlTagExist = htmlTag != null && htmlTag && htmlTag?.tag[_length];

    if (htmlTagExist) {
      i = htmlTag[_next];

      let model: ElementModel = {
        [_tag]: htmlTag[_tag],
        [_id]: htmlTag[_id],
        [_class]: htmlTag[_class],
        [_attributes]: {},
      };

      if (!htmlTag.config || i >= input.length) {
        result[_push](model);
        continue;
      }

      if (input[i] === "\(") {
        const attribute = parseAttributes(input, i);

        model[_attributes] = attribute[_value];

        i = attribute[_next];
      }

      if (input[i] === "\[") {
        const children = parseChildren(input, i);

        if (children[_value].length > 0) {
          model[_children] = children[_value];
        }

        i = children[_next];
      }

      result[_push](model);
    }

    const text = parseQuotedString(input, i);
    const textExist = text[_value] != null;

    if (textExist) {
      result[_push](text[_value]);
      i = text[_next];
    }

    i++;
  }

  return result;
}

// 將解析後的物件結構轉換成 HTML 字串
function parseToHTML(result: any): DocumentFragment {
  const temp = createElement(_temp) as DocumentFragment;

  if (!$Array[_isArray](result)) {
    return temp;
  }

  for (let e of result) {
    if (result == null) {
      continue;
    }

    const tag =
      e[_tag] + (e[_id] == null ? "" : "#" + e[_id]) + (e[_class] == null ? "" : "." + e[_class][_replace](/\s/g, "."));
    const dom = typeof e === "string" ? $document[_createTextNode](e) : createElement(tag, e[_attributes] || {});

    if (dom == null) {
      continue;
    }

    if (typeof e !== "string") {
      dom.appendChild(parseToHTML(e[_children]));
      temp.appendChild(dom as Element);
    } else {
      let elm = $document[_createElement]("section");
      elm.innerHTML = e;
      for (let a of [...elm.childNodes]) {
        if (a.nodeType === Node.TEXT_NODE) {
          const textContent = String(a.nodeValue).trim();
          const dom = $document[_createTextNode](textContent);
          temp.appendChild(dom);
        } else {
          temp.appendChild(a);
        }
      }
    }
  }

  return temp;
}

// 修改 parseTagWithIdAndClass 函數來處理兩種語法
function parseTagWithIdAndClass(input: string, startIndex: number): ElementTagModel {
  let i = startIndex;
  let tag = "";
  let id = "";
  let className = "";
  let classList: string[] = [];
  let is_id = false;
  let is_class = false;

  if (input[i] === '"' || i >= input.length) {
    return {
      [_tag]: tag[_trim](),
      [_id]: id || null,
      [_class]: className || null,
      [_next]: i,
      config: false,
    };
  }

  while (i < input.length) {
    if (/[\s\,]/[_test](input[i]) && !/\n/[_test](input[i])) {
      i++;
    }

    if (input[i] == null) {
      return {
        [_tag]: tag[_trim](),
        [_id]: id || null,
        [_class]: className || null,
        [_next]: i,
        config: false,
      };
    } else if (/[a-zA-Z0-9\_\-]/[_test](input[i]) && !is_id && !is_class) {
      tag += input[i];
      i++;
    } else if (input[i] === "#") {
      is_id = true;
      i++;
    } else if (is_id && /[a-zA-Z0-9\_\-]/[_test](input[i])) {
      id += input[i];
      i++;
    } else if (input[i] === ".") {
      is_id = false;
      is_class = true;
      i++;

      let str = "";
      let j = i;

      while (/[a-zA-Z0-9_-]/[_test](input[j])) {
        str += input[j];
        j++;
      }

      is_class = false;

      classList[_push](str);
      className = classList[_join](" ");

      i = j;
    } else if (/[\n\"\(\[]/[_test](input[i])) {
      return {
        [_tag]: tag[_trim](),
        [_id]: id || null,
        [_class]: className || null,
        [_next]: i,
        config: true,
      };
    } else {
      i++;
    }
  }

  return {
    [_tag]: tag[_trim](),
    [_id]: id || null,
    [_class]: className || null,
    [_next]: i,
    config: false,
  };
}

function parseQuotedString(input: string, startIndex: number): ElementValueModel {
  let i = startIndex;
  let result = "";

  if (input[i] !== '"') {
    return {
      [_value]: result,
      [_next]: i,
    };
  }

  // * 略過第一個 "
  i++;

  while (i < input.length) {
    // * 略過空白
    if (/\s/[_test](input[i])) {
      i++;
    } else if (input[i] !== '"') {
      result += input[i];
      i++;
    } else {
      break;
    }
  }

  // * 略過最後一個 "
  i++;

  return {
    [_value]: result,
    [_next]: i,
  };
}

function parseAttributes(input: string, startIndex: number): any {
  let i = startIndex;
  let record: any = {};
  let key = "";

  if (input[i] !== "\(") {
    return {};
  }

  // * 略過第一個 (
  i++;

  while (i < input[_length]) {
    // * 略過空白
    if (/[\s\:]/[_test](input[i])) {
      i++;
    } else if (/\"/[_test](input[i])) {
      const result = parseQuotedString(input, i);
      record[key] = result.value;
      key = "";
      i = result[_next];
    } else if (/[A-Za-z0-9\-\_]/[_test](input[i])) {
      key += input[i];
      i++;
    } else if (input[i] === "\)" && input[i - 1] !== "\\") {
      break;
    } else {
      i++;
    }
  }

  // * 略過最後一個 (
  i++;

  if (/[\s]/[_test](input[i])) {
    i++;
  }

  return {
    [_value]: record,
    [_next]: i,
  };
}

function parseChildren(input: string, startIndex: number): ElementChildrenModel {
  let i = startIndex;
  let result: (ElementModel | string)[] = [];
  let level = 0;

  if (input[i] !== "\[") {
    return {
      [_value]: result,
      [_next]: i + 1,
    };
  }

  // * 略過第一個 (
  i++;

  while (i < input[_length]) {
    const char = input[i];
    if (char === "[") {
      level++;
    } else if (char === "]") {
      if (level === 0) {
        break;
      }
      level--;
    }
    const htmlTag = parseTagWithIdAndClass(input, i);
    const htmlTagExist = htmlTag != null && htmlTag && htmlTag?.tag[_length];

    if (htmlTagExist) {
      i = htmlTag[_next];

      let model: ElementModel = {
        [_tag]: htmlTag[_tag],
        [_id]: htmlTag[_id],
        [_class]: htmlTag[_class],
        [_attributes]: {},
      };

      if (!htmlTag.config || i >= input.length) {
        result[_push](model);
        continue;
      }

      if (input[i] === "\(") {
        const attribute = parseAttributes(input, i);

        model[_attributes] = attribute[_value];

        i = attribute[_next];
      }

      if (input[i] === "\[") {
        const children = parseChildren(input, i);

        if (children[_value].length > 0) {
          model[_children] = children[_value];
        }

        i = children[_next];
      }

      result[_push](model);
    }

    const text = parseQuotedString(input, i);
    const textExist = text[_value] != null;

    if (textExist) {
      result[_push](text[_value]);
      i = text[_next];
    }

    i++;
  }

  return {
    [_value]: result,
    [_next]: i,
  };
}
