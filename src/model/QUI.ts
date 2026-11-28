class QUI {
  element!: Element;
  data: Record<string, any> = {};
  event: Record<string, Function> = {};

  #isInit: boolean = true;
  #lifecycle: Lifecycle | null = null;
  // NOTE: 需重新渲染的 key
  #bindingKeys: Set<string> = new Set();
  // NOTE: 有綁定資料與最後一次渲染狀態，用於更新時比較
  #bindingBlocks: Set<QUIBindingBlock> = new Set();
  // NOTE: 與 key 相關的區塊
  #bindingBlocksMap: Map<string, Set<QUIBindingBlock>> = new Map();

  get body() {
    return this.element;
  }

  constructor(config: Record<string, any>) {
    const id = String(config.id || "").trim();
    const renderText = typeof config.render == "function" ? config.render() : null;

    let rootElement: Element | null = ((_) => {
      if (id.length < 1) {
        if (renderText != null) {
          const uuid = getUniqueID(64);
          const section = document.createElement("section");
          section.id = uuid;
          section.classList.add("QUIFragment");
          section.appendChild(htmlParser(renderText));
          return section;
        } else {
          console.error(error.notExist.domId);
          return null;
        }
      } else {
        return document.getElementById(id);
      }
    })();
    if (rootElement == null) {
      console.error(error.notExist.dom);
      return;
    }
    this.#init(config, rootElement, renderText);
  }

  async #init(config: Record<string, any>, rootElement: Element, renderText: string | null) {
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

  async #i18nDic(config: Record<string, any> = {}): Promise<Record<string, any>> {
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
          } catch {
            // 若讀取失敗，設置為空記錄
            data.quickui_i18n[key] = {};
          }
        } else {
          // 若子項目非字串，直接設定
          data.quickui_i18n[key] = value;
        }
      }
    } else {
      // 若無效格式，設置為空記錄
      data.quickui_i18n = {};
    }

    // 設置當前語言
    data.quickui_i18nLang = config.i18nLang || "en";

    return data;
  }

  async #importPathTemplates(rootElement: Element) {
    const directives = [tagFor, tagIf, tagElseIf, tagElif, tagElse];

    // * 檢查父元素群是否有 {:for/:if}
    const inDirectiveBlock = (element: Element) => {
      for (let e: Element | null = element.parentElement; e != null && e !== rootElement; e = e.parentElement) {
        if (directives.some((name) => e!.hasAttribute(name))) {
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
  #scanAttrs(targetElement: Element) {
    const props: Record<string, string> = {};
    for (const attr of Array.from(targetElement.attributes)) {
      const value = attr.value.trim();
      if (this.#isSyntax(attr.name) || value.startsWith("i18n.")) {
        props[attr.name] = value;
      }
    }
    if (Object.keys(props).length < 1) {
      return;
    }

    const keys = new Set<string>();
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

  #isSyntax(key: string) {
    return key.startsWith(":") || key.startsWith("q-") || key.startsWith("@") || key.startsWith("qe-");
  }

  #scanNodes(rootElement: Element) {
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
            node: node as Text,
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
        const template = node.cloneNode(true) as Element;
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
        const group: Element[] = [node];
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
        const templates = group.map((e) => e.cloneNode(true) as Element);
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

  #baseKeysOf(childNodes: Node[]) {
    const keys = new Set<string>();
    for (const node of childNodes) {
      this.#trackBaseKeys(node, keys, new Set());
    }
    return keys;
  }

  #trackBaseKeys(rootNode: Node, keys: Set<string>, directiveKeys: Set<string>) {
    const append = (key: string, directiveKeys: Set<string>) => {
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

  #attrBaseKeys(tagName: string, tagVal: string): string[] {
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

  #expressionBaseKeys(value: string): string[] {
    // NOTE: {{ }}
    const found = value.match(new RegExp(regexText, "g"));
    const exprs = found ? found.map((e) => ((e.match(regexText) || [])[1] || "").trim()) : [value.trim()];
    const keys: string[] = [];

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
  async #renderTemplate(templates: Element[], scope: Record<string, any> | null, root: Record<string, any>): Promise<Node[]> {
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
  #build(vdom: vDOM): Element {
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
  async #planFor(block: Extract<QUIBindingBlock, { kind: "for" }>, root: Record<string, any>, force: boolean) {
    const data = this.#getDataValue(block.val2, root);
    const entries: [any, any][] = Array.isArray(data)
      ? data.map((item: any, index: number) => [index, item])
      : data != null && typeof data === "object"
        ? Object.entries(data)
        : [];
    const isArray = Array.isArray(data);
    const old = new Map(block.items.map((item) => [item.key, item]));
    const seen = new Map<string, number>();
    const items: QUIForItem[] = [];
    let keyMissing = false;

    for (const [index, item] of entries) {
      const scope: Record<string, any> = isArray ? { [block.val0]: item, [block.val2]: data } : { [block.val0]: index, [block.val2]: data };
      if (block.val1) {
        scope[block.val1] = isArray ? index : item;
      }

      // * 以 `:key` 或索引作為項目鍵，重複鍵加上序號
      let rawKey = block.keyExpr ? block.keyExpr.split(".").reduce((value: any, name: string) => value?.[name], scope) : index;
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
      let cursor: Node = block.start;
      for (const item of items) {
        for (const node of item.nodes) {
          if (cursor.nextSibling !== node) {
            cursor.parentNode!.insertBefore(node, cursor.nextSibling);
          }
          cursor = node;
        }
      }
      block.items = items;
    };
  }

  #i18n(key: string) {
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
  #attrReplace(block: Extract<QUIBindingBlock, { kind: "attr" }>) {
    const vdom = { tag: block.element.tagName.toLowerCase(), data: null };
    for (const [key, value] of Object.entries(block.props)) {
      // * `:key` 不輸出；`:model` 只在初始化時綁定
      if (key === tagKey || (!this.#isInit && key.toLowerCase().startsWith(tagModel))) {
        continue;
      }
      const resolved = value.startsWith("i18n.")
        ? String(this.#i18n(value.replace(/^i18n\./, "")))
        : JSON.stringify(this.#getDataValue(value, this.data) ?? value);
      if (block.values[key] === resolved) {
        continue;
      }
      block.values[key] = resolved;
      this.#patchProp(block.element, key, value, vdom);
    }
  }

  // NOTE: {{ }} 內容替換
  #textReplace(block: Extract<QUIBindingBlock, { kind: "text" }>) {
    let value = block.template;
    for (const item of block.template.match(new RegExp(regexText, "g")) || []) {
      const fit = ((item.match(regexText) || [])[1] || "").trim();
      if (fit.length < 1) {
        continue;
      }
      const resolved = fit.startsWith("i18n.") ? this.#i18n(fit.replace(/^i18n\./, "")) : this.#getDataValue(fit, this.data);
      if (resolved == null) {
        continue;
      }
      value = value.replace(new RegExp("{{\\s*?" + fit.replace(/(\?|\.|\+|\*|\\|\%|\-|\(|\))/g, "\\$1") + "\\s*?}}", "i"), () => String(resolved));
    }
    if (value !== block.value) {
      block.node.textContent = value;
      block.value = value;
    }
  }

  // NOTE: :if/:else-if/:elif/:else 區塊替換
  #directiveReplace(block: Extract<QUIBindingBlock, { kind: "if" }>, nodes: Node[]) {
    for (const node of block.nodes) {
      node.parentNode?.removeChild(node);
    }
    let cursor: Node = block.start;
    for (const node of nodes) {
      cursor.parentNode!.insertBefore(node, cursor.nextSibling);
      cursor = node;
    }
    block.nodes = nodes;
  }

  // * all=true 時全部渲染，用於初始化
  async #updateVdom(renderAll: boolean) {
    const changed = this.#bindingKeys;
    this.#bindingKeys = new Set();
    const hit = (keys: Set<string>) => renderAll || [...keys].some((key) => changed.has(key));
    // * 深度複製當前數據供本輪渲染使用
    const root = JSON.parse(JSON.stringify(this.data));
    const jobs: [string, () => void][] = [];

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
        } else if (block.kind === "if" && hit(block.baseKeys)) {
          const version = ++block.version;
          const nodes = await this.#renderTemplate(block.templates, null, root);
          jobs.push([block.kind, () => block.version === version && this.#directiveReplace(block, nodes)]);
        } else if (block.kind === "text" && hit(block.baseKeys)) {
          jobs.push([block.kind, () => this.#textReplace(block)]);
        } else if (block.kind === "attr" && hit(block.baseKeys)) {
          jobs.push([block.kind, () => this.#attrReplace(block)]);
        }
      } catch (err) {
        console.error(error.internal.renderBlock(block.kind), err);
      }
    }

    // * 於下一幀一次套用所有變更
    await new Promise((resolve) => requestAnimationFrame(resolve));
    for (const [kind, job] of jobs) {
      try {
        job();
      } catch (err) {
        console.error(error.internal.renderBlock(kind), err);
      }
    }
    this.#renderEffects();
  }

  // * 處理顯示與展開效果
  #renderEffects() {
    const dom = this.element as HTMLElement;

    dom.classList.add(_show);

    if (dom.getAttribute(_effect) == "expand") {
      dom.style.minHeight = dom.scrollHeight + "px";
    }

    setTimeout(() => {
      dom.removeAttribute(_effect);
      dom.removeAttribute(_mask);
      dom.classList.remove("fade-in");
      dom.classList.remove("loading-block");
      dom.classList.remove("expand");
      dom.classList.remove("show");
    }, 300);
  }

  // * 依據 `props` 屬性渲染 attributes
  #patchProp(element: Element, key: string, value: string, vdom: Pick<vDOM, "tag" | "data">) {
    let processedValue = value;

    if (value.startsWith("i18n.")) {
      const i18nKey = value.replace(/^i18n\./, "");
      const currentLang = this.data.quickui_i18nLang;
      const translations = this.data.quickui_i18n[currentLang];

      if (i18nKey.includes(".")) {
        console.error(error.invalid.i18nNestedAttr(value));
      } else if (translations && translations[i18nKey]) {
        processedValue = translations[i18nKey];
      }
    }

    // * `props` 屬性由 `:@` / `@` 開頭
    // * └── 設置 event
    if (key.startsWith(":@") || key.startsWith("@") || key.startsWith("qe-")) {
      if (!key.startsWith(":@")) {
        const action = this.#getDataValue(processedValue, vdom.data) || processedValue;
        (element as any)[key.replace(/^(\@|qe-)/, "on")] = this.event[action];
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
  #addInputListener(element: Element, key: string, value: string) {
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
          ...document.body.querySelectorAll<HTMLInputElement>("input[name='" + (e.target as HTMLInputElement).name + "'][type='" + type + "']:checked"),
        ]
          .map((e) => e.value)
          .join(",");
      });
    } else if (is_input || is_textarea || is_select) {
      for (const name of is_select ? ["change"] : ["keyup", "change"]) {
        element.addEventListener(name, (e) => {
          this.data[value] = (e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value || "";
        });
      }
    }

    element.removeAttribute(key);
  }

  // * 設置 `props` 屬性由 `:` || `q-` 開頭的 attributes
  #setAttribute(element: Element, key: string, value: string, vdom: Pick<vDOM, "tag" | "data">) {
    const keyCheck = key.toLowerCase();
    const data_value = this.#getDataValue(value, vdom.data) ?? value;
    const attr_html = (prop_html[keyCheck] || "").trim();
    const camelKey = getCamelString(key);

    if ((keyCheck === ":" + _lazyload || keyCheck === "q-" + _lazyload) && value.trim().length > 0) {
      if (this.#isInit) {
        const effect = element.getAttribute(":" + _effect) || element.getAttribute("q-" + _effect) || "";
        (element as HTMLImageElement).src = effect === "circle" ? svgLoading : gifEmpty;
        lazyloadObserver.observe(element);
      } else if (element.getAttribute(_lazyload) != null) {
        (element as HTMLImageElement).src = svgLoading;
        lazyloadObserver.observe(element);
      } else {
        // * 不重複讀取
        (element as HTMLImageElement).src = data_value;
        return;
      }
    }

    if ((keyCheck === ":" + _html || keyCheck === "q-" + _html) && value.trim().length > 0) {
      element.innerHTML = data_value;
    } else if (keyCheck === tagFor || keyCheck in prop_if_else) {
    } else if (keyCheck === ":src" && vdom.tag.toLowerCase() === "temp-svg" && value.trim().length > 0) {
      element.setAttribute(_src, data_value);
      svgObserver.observe(element);
    } else if (keyCheck in prop_html) {
      (element as any)[attr_html] = data_value;
    } else if (camelKey in (element as HTMLElement).style && !((key === ":" + _animation || key === "q-" + _animation) && /(fade-in|expand)/.test(value))) {
      ((element as HTMLElement).style as any)[camelKey] = data_value;
    } else if ((keyCheck === ":" + _hide || keyCheck === "q-" + _hide) && Boolean(isNaN(+data_value) ? data_value : +data_value)) {
      (element as HTMLElement).style.display = "none";
    } else {
      element.setAttribute(`${key.replace(/^[\:q]\-?/, "")}`, data_value);
    }

    element.removeAttribute(key);
  }

  // * 從數據對象中獲取指定值，並根據不同格式進行處理
  #getDataValue(value: string, data?: Record<string, any>) {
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
      value = value.match(regexText)![1];
    }

    // * 檢查是否為長度計算函式
    const is_length = /^LENGTH\(.+\)/.test(value);

    if (is_length) {
      value = value.replace(/^LENGTH\(|\)$/g, "");
    }

    // * 檢查是否為計算函式
    const is_calc = /^CALC\(.*\)$/.test(value);
    let operator = "";
    let num = 0;

    if (is_calc) {
      // * 解析計算函式
      value = value.replace(/^CALC\(|\)$/g, "");

      const fit = value.match(regexCalc);

      value = fit![1];
      operator = fit![2];
      num = +fit![3] || 0;
    }

    // * 檢查是否為大寫或小寫轉換函式
    const is_upper = /^UPPER\(.*\)$/.test(value);
    const is_lower = /^LOWER\(.*\)$/.test(value);

    if (is_upper || is_lower) {
      value = value.replace(/^(UPPER|LOWER)\(|\)$/g, "");
    }

    // * 檢查是否為日期函式
    const is_date = /^DATE\([\w\,\-\s\:]*\)$/.test(value);
    let date_format = "";

    if (is_date) {
      // * 解析日期函式
      value = value.replace(/^DATE\(|\)$/g, "");

      const fit = value.match(/(\w+),\s*([^\n]+)/);
      value = fit![1];
      date_format = fit![2];
    }

    // * 從數據對象中獲取目標值，找不到再從內部 data 中獲取
    const lookup = (source: Record<string, any>) => value.split(".").reduce((target: any, name: string) => target?.[name], source);
    let targetVal = lookup(data || this.data);
    if (targetVal == null && data != null && data !== this.data) {
      targetVal = lookup(this.data);
    }

    // * 計算長度
    let len = "";
    if (targetVal != null && targetVal instanceof Object && !Array.isArray(targetVal)) {
      len = String(Object.keys(targetVal).length);
    } else if (targetVal != null) {
      len = targetVal.length;
    }

    // * 根據不同格式處理並返回結果
    if (is_sub) {
      if (is_length) {
        return front + len + tail;
      } else if (is_calc) {
        targetVal = calc(targetVal, operator, num);

        if (targetVal == null) {
          return;
        }
      }

      return front + targetVal + tail;
    }

    if (is_length) {
      return len;
    } else if (is_calc) {
      targetVal = calc(targetVal, operator, num);

      if (targetVal == null) {
        return;
      }
    } else if (is_upper) {
      return targetVal.toUpperCase();
    } else if (is_lower) {
      return targetVal.toLowerCase();
    } else if (is_date) {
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
      } else if (e.nodeType !== Node.COMMENT_NODE) {
        fragment.appendChild(e.cloneNode(true));
      }
    }

    return fragment;
  }

  lang(lang: string) {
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
