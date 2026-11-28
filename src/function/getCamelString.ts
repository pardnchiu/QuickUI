function getCamelString(text: string) {
  // 使用正則表達式將連字符轉換為空格
  let spacedStr = text.toString().replace(/^\:/g, "").replace(/-+/g, " ");

  // 將每個單詞的首字母轉換為大寫
  let camelCaseStr = spacedStr.replace(/(?:^\w|[A-Z]|\b\w)/g, function (word: string, index: number) {
    return index === 0 ? word.toLowerCase() : word.toUpperCase();
  });

  // 移除空格
  return camelCaseStr.replace(/\s+/g, "");
}
