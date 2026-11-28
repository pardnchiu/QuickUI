function calc(value0: number | string, operator: string, value1: number | string) {
  value0 = Number(value0);
  value1 = Number(value1);

  if (isNaN(value0) || isNaN(value1)) {
    return;
  } else if (operator === "+") {
    return value0 + value1;
  } else if (operator === "-") {
    return value0 - value1;
  } else if (operator === "*") {
    return value0 * value1;
  } else if (operator === "/") {
    return value0 / value1;
  } else if (operator === "%") {
    return value0 % value1;
  } else {
    return value0;
  }
}
