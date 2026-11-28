function replaceText(template: string, resolve: (expr: string) => any): string {
  let value = template;
  for (const item of template.match(new RegExp(regexText, "g")) || []) {
    const expr = ((item.match(regexText) || [])[1] || "").trim();
    const resolved = resolve(expr);
    if (resolved == null) {
      continue;
    }
    value = value.replace(new RegExp("{{\\s*?" + expr.replace(regexEscape, "\\$1") + "\\s*?}}", "i"), () => String(resolved));
  }
  return value;
}
