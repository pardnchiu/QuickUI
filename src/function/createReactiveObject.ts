function createReactiveObject(
  obj: any,
  path: string,
  callback: (property: string | symbol, newValue: any, oldValue: any) => void,
): any {
  // 遞迴代理巢狀物件
  return new Proxy(obj, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      const newPath = path ? `${path}.${property.toString()}` : property.toString();

      // 如果屬性是物件，遞迴代理，讓子項目也能偵測變化
      if (typeof value === "object" && value !== null) {
        return createReactiveObject(value, newPath, callback); // 遞迴代理巢狀物件
      }
      return value;
    },
    set(target, property, newValue, receiver) {
      const oldValue = target[property];
      const result = Reflect.set(target, property, newValue, receiver);
      const newPath = path ? `${path}.${property.toString()}` : property.toString();

      // 如果新值不同於舊值，則觸發回調
      if (oldValue !== newValue) {
        callback(newPath, newValue, oldValue);
      }
      return result;
    },
  });
}
