function parseFor(value: string): QUIForExpr {
  return {
    val0: (value.match(regexForVal0) || [])[1] || "",
    val1: (value.match(regexForVal1) || [])[1],
    val2: (value.match(regexForVal2) || [])[1] || "",
  };
}
