class vDOM {
  tag: string = "";
  props: Record<string, string> = {};
  children: (vDOM | string)[] = [];
  data: any = null;
  #resolveExpr: QUIExprResolver = () => null;

  constructor(element: Element) {
    // * 檢查是否為 `<script>` 標籤
    if (element.tagName.toLowerCase() === "script") {
      // * 確認 `<head>` 中是否已存在相同的 `<script>`
      let is_exist = false;

      for (const e of document.head.querySelectorAll("script") || []) {
        if (
          // * `src` 重複
          ((element as HTMLScriptElement).src != null && e.src === (element as HTMLScriptElement).src) ||
          // * `textContent` 重複
          (element.textContent != null && e.textContent === element.textContent)
        ) {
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
    this.children = removeEmptyTextNode(element).map((child: Node) =>
      child.nodeType === Node.ELEMENT_NODE
        ? // * 子元素非文字，循環嵌套
          new vDOM(child as Element)
        : // * 子元素非文字，循環嵌套
          (child.textContent || "").trim(),
    );
  }

  async updateChildren(resolveExpr: QUIExprResolver) {
    this.#resolveExpr = resolveExpr;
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
  #updateChildrenBasedOnFor(vdom: vDOM | string) {
    let index = 0;

    if (typeof vdom == "string" || vdom.children.length < 1) {
      return;
    }

    while (index < vdom.children.length) {
      const child = vdom.children[index];

      // * 子節點為文字 -> 略過
      if (typeof child == "string") {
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
      const { val0, val1, val2 } = parseFor(valFor);

      let data = getDataValue(val2, vdom.data, this.data);
      let children = [];

      // * 移除屬性 `:for`
      delete child.props[tagFor];

      // * val2 是陣列
      if (Array.isArray(data)) {
        data = JSON.parse(JSON.stringify(data));

        for (const childIndex in data) {
          const child_data = JSON.parse(JSON.stringify(data[+childIndex]));

          let new_child = structuredClone(child);

          /**
           * NOTE:
           * <p :for="(val0, val1) in val2">
           *   <b :for="e in val0">{{ val1 }}-{{ e }}</b>
           * </p>
           **/
          new_child.data = {
            ...child.data,
            ...JSON.parse(
              JSON.stringify({
                [val0]: child_data, // * value
                [val2]: data, // * array
              }),
            ),
          };

          if (val1 != null) {
            new_child.data[val1] = +childIndex; // * index
          }

          children.push(new_child);
        }
        vdom.children.splice(index, 1, ...children);
        // * 調整索引以跳過新添加的子節點
        index += children.length;
      }
      // * data 存在且為 object
      else if (data != null && typeof data === "object") {
        data = JSON.parse(JSON.stringify(data));

        for (const key in data) {
          const child_data = JSON.parse(JSON.stringify(data[key]));

          let new_child = structuredClone(child);
          new_child.data = {
            ...child.data,
            ...JSON.parse(
              JSON.stringify({
                [val0]: key, // * key
                [val1 as string]: child_data, // * value
                [val2]: data, // * object
              }),
            ),
          };

          children.push(new_child);
        }
        vdom.children.splice(index, 1, ...children);
        // * 調整索引以跳過新添加的子節點
        index += children.length;
      } else {
        // * 來源不是陣列或物件（字串、null、不存在）=> 刪除子節點
        vdom.children.splice(index, 1);
      }
    }

    // * 遞歸處理子節點
    for (let e of vdom.children) {
      this.#updateChildrenBasedOnFor(e);
    }
  }

  // * 依據 `:if` 屬性動態生成子節點
  #updateChildrenBasedOnIf(vdom: vDOM | string) {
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
      } else if (!(tagIf in child.props)) {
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
          } else if (is_else) {
            vdom.children.splice(index, ary.length, node_target);
          } else if (attr_value != null) {
            // 分析條件運算
            const val0 = attr_value.split(regexCompare)[0];
            const val1 = attr_value.split(regexCompare)[1];
            const compare = ((attr_value.match(regexCompare) || ([] as any))[0] || "").trim();
            const value = getDataValue(val0, node_target.data, this.data);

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
              } else if (val1 == "true") {
                isFit = Boolean(value);
              } else if (val1 == "false") {
                isFit = !Boolean(value);
              } else if (val1 == "empty") {
                isFit = String(value ?? "").length < 1;
              }
              // 數值不為null -> 判斷是否符合
              else {
                // NOTE: 避免 0 被轉成空字串
                isFit = String(value ?? "") == String(val1);
              }
            }
            // 如果比較運算子為 `!=`
            else if (compare === "!=" || compare === "!==") {
              // 如果比較值為 `null`，判斷是否不為 `null`
              if (val1 == "null") {
                isFit = value != null;
              } else if (val1 == "true") {
                isFit = !Boolean(value);
              } else if (val1 == "false") {
                isFit = Boolean(value);
              } else if (val1 == "empty") {
                isFit = String(value ?? "").length > 0;
              }
              // 如果數值不為 `null`，判斷是否不符合
              else {
                /// NOTE: 避免 0 被轉成空字串
                isFit = String(value ?? "") != String(val1);
              }
            }

            if (isFit) {
              delete (node_target as vDOM).props[tagIf];
              vdom.children.splice(index, ary.length, node_target);
              return;
            }
          }
        }
      })();

      if (!isFit) {
        if (hasElse) {
          index++;
        } else {
          vdom.children.splice(index, ary.length);
        }
      }
    }

    for (let e of vdom.children) {
      this.#updateChildrenBasedOnIf(e);
    }
  }

  // * 依據 `:path` 屬性插入子節點
  async #updateChildrenBasedOnPath(vdom: vDOM | string) {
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
      const val = String(getDataValue(valPath, vdom.data, this.data) ?? valPath).trim();

      delete child.props[tagPath];

      if (val.length < 1) {
        index++;
        continue;
      }

      const text = await fetchPath(val);
      if (text == null) {
        vdom.children.splice(index, 1);
        continue;
      }

      const dom = createElement("div", text) as Element;
      const vdomNew = new vDOM(dom as Element);

      vdom.children.splice(index, 1, ...vdomNew.children);
    }

    for (let e of vdom.children) {
      await this.#updateChildrenBasedOnPath(e);
    }
  }

  // * 取代內文 `{{ value }}`
  #updateVDOM(vdom: vDOM | string) {
    let index = 0;

    if (typeof vdom == "string" || vdom.children.length < 1) {
      return;
    }

    while (index < vdom.children.length) {
      let child = vdom.children[index];

      // * 子節點為文字
      if (typeof child == "string") {
        vdom.children[index] = replaceText(child, (expr) => this.#resolveExpr(expr, vdom.data));
      }
      // * 子節點為 vDOM
      else {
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
}
