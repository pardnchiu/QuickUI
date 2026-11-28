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
  const origin = input.trim();
  const result = parseToObject(origin);
  const element = parseToHTML(result);
  return element;
}

function parseToObject(input: string): (ElementModel | string)[] {
  const result: (ElementModel | string)[] = [];
  let i = 0;

  while (i < input.length) {
    const htmlTag = parseTagWithIdAndClass(input, i);
    const htmlTagExist = htmlTag != null && htmlTag && htmlTag?.tag.length;

    if (htmlTagExist) {
      i = htmlTag.next;

      let model: ElementModel = {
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
function parseToHTML(result: any): DocumentFragment {
  const temp = createElement("temp") as DocumentFragment;

  if (!Array.isArray(result)) {
    return temp;
  }

  for (let e of result) {
    if (result == null) {
      continue;
    }

    const tag =
      e.tag + (e.id == null ? "" : "#" + e.id) + (e.class == null ? "" : "." + e.class.replace(/\s/g, "."));
    const dom = typeof e === "string" ? document.createTextNode(e) : createElement(tag, e.attributes || {});

    if (dom == null) {
      continue;
    }

    if (typeof e !== "string") {
      dom.appendChild(parseToHTML(e.children));
      temp.appendChild(dom as Element);
    } else {
      let elm = document.createElement("section");
      elm.innerHTML = e;
      for (let a of [...elm.childNodes]) {
        if (a.nodeType === Node.TEXT_NODE) {
          const textContent = String(a.nodeValue).trim();
          const dom = document.createTextNode(textContent);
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
    } else if (regexNameChar.test(input[i]) && !is_id && !is_class) {
      tag += input[i];
      i++;
    } else if (input[i] === "#") {
      is_id = true;
      i++;
    } else if (is_id && regexNameChar.test(input[i])) {
      id += input[i];
      i++;
    } else if (input[i] === ".") {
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
    } else if (/[\n\"\(\[]/.test(input[i])) {
      return {
        tag: tag.trim(),
        id: id || null,
        class: className || null,
        next: i,
        config: true,
      };
    } else {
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

function parseQuotedString(input: string, startIndex: number): ElementValueModel {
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
    value: result,
    next: i,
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

  while (i < input.length) {
    // * 略過空白
    if (/[\s\:]/.test(input[i])) {
      i++;
    } else if (/\"/.test(input[i])) {
      const result = parseQuotedString(input, i);
      record[key] = result.value;
      key = "";
      i = result.next;
    } else if (regexNameChar.test(input[i])) {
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

  if (regexSpace.test(input[i])) {
    i++;
  }

  return {
    value: record,
    next: i,
  };
}

function parseChildren(input: string, startIndex: number): ElementChildrenModel {
  let i = startIndex;
  let result: (ElementModel | string)[] = [];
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
    } else if (char === "]") {
      if (level === 0) {
        break;
      }
      level--;
    }
    const htmlTag = parseTagWithIdAndClass(input, i);
    const htmlTagExist = htmlTag != null && htmlTag && htmlTag?.tag.length;

    if (htmlTagExist) {
      i = htmlTag.next;

      let model: ElementModel = {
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
