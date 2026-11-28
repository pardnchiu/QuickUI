function createElement(tag = "", val0?: any, val1?: any) {
  const css_tag = ((tag.match(/^[\w-]+/i) || [])[0] || "").trim();
  const css_id = ((tag.match(/\#([\w_-]+)?/i) || [])[1] || "").trim();
  const css_class = (regexCssClass.test(tag) ? tag.match(regexCssClass) || [] : []).map((e: string) => e.replace(/^\./, ""));

  if (css_tag.length < 1) {
    return;
  }

  let dom;
  let isTemp = false;

  if (tag === "temp") {
    isTemp = true;
    dom = document.createDocumentFragment();
  } else {
    dom = document.createElement(css_tag);
  }

  if (css_id.length) {
    (dom as HTMLElement).id = css_id;
  }

  for (let e of css_class) {
    (dom as HTMLElement).classList.add(e);
  }

  if (val0 == null && val1 != null) {
    [val0, val1] = [val1, null];
  }

  let attribute_value;
  let children_value;

  if (val0 != null && val1 != null) {
    [attribute_value, children_value] = [val0, val1];
  } else if (val1 == null) {
    if (typeof val0 === "string" || typeof val0 === "number" || Array.isArray(val0)) {
      children_value = val0;
    } else {
      attribute_value = val0;
    }
  } else if (val0 == null) {
    return dom;
  }

  if (typeof attribute_value === "object" && attribute_value != null) {
    for (const e in attribute_value) {
      if (!attribute_value["hasOwnProperty"](e)) {
        continue;
      }

      const value = attribute_value[e];

      if (["value", "innerText", "innerHTML", "textContent", "contentEditable"].indexOf(e) != -1) {
        (dom as any)[e] = value;
      } else if (["color", "backgroundColor", "width", "height", "display", "float"].indexOf(e) != -1) {
        ((dom as HTMLElement).style as any)[e] = value;
      } else if (value != null) {
        (dom as HTMLElement).setAttribute(e, value);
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
        (dom as HTMLImageElement).src = value;
      } else if (isTemp) {
        dom.appendChild(document.createTextNode(children_value));
      } else {
        (dom as HTMLElement).innerHTML = value;
      }
    } else if (is_array) {
      for (let e of children_value) {
        const is_string = typeof e === "string";
        const is_number = typeof e === "number";
        const is_element = e instanceof Node;

        if (is_string || is_number) {
          dom.appendChild(document.createTextNode(String(e)));
        } else if (is_element) {
          dom.appendChild(e);
        }
      }
    }
  }

  return dom;
}

window._ = createElement;
