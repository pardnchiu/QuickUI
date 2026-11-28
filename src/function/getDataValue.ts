function getDataValue(value: string, data: Record<string, any> | null | undefined, root: Record<string, any>) {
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

    value = fit![1];
    operator = fit![2];
    num = +fit![3] || 0;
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
    value = fit![1];
    date_format = fit![2];
  }

  // * 從數據對象中獲取目標值，找不到再從內部 data 中獲取
  const lookup = (source: Record<string, any>) => value.split(".").reduce((target: any, name: string) => target?.[name], source);
  let targetVal = lookup(data || root);
  if (targetVal == null && data != null && data !== root) {
    targetVal = lookup(root);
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
