interface Window {
  QUI: any;
  _: any;
  $: any;
}

type QUIForItem = { key: string; snap: string; nodes: Node[] };

type QUIBindingBlock =
  | {
      kind: "for";
      start: Comment;
      end: Comment;
      template: Element;
      val0: string;
      val1: string | undefined;
      val2: string;
      keyExpr: string;
      source: string;
      itemBaseKeys: Set<string>;
      items: QUIForItem[];
      version: number;
    }
  | { kind: "if"; start: Comment; end: Comment; templates: Element[]; baseKeys: Set<string>; nodes: Node[]; version: number }
  | { kind: "text"; node: Text; template: string; baseKeys: Set<string>; value: string | null }
  | { kind: "attr"; element: Element; props: Record<string, string>; baseKeys: Set<string>; values: Record<string, string> };

type QUIForExpr = { val0: string; val1: string | undefined; val2: string };

type QUIExprResolver = (expr: string, data: Record<string, any> | null) => any;
