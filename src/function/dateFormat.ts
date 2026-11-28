function dateFormat(num: number, format: string = "yyyy/MM/DD (ddd) HH:mm:ss") {
  const date = new Date(num * 1000);

  const y = String(date.getFullYear());
  const M = String(date.getMonth() + 1);
  const D = String(date.getDate());
  const d = String(date.getDay());
  const H = String(date.getHours());
  const m = String(date.getMinutes());
  const s = String(date.getSeconds());
  const ms = String(date.getMilliseconds());
  let map: any = {
    YYYY: y,
    yyyy: y,
    YY: y.slice(-2),
    yy: y.slice(-2),
    Y: y.slice(-2),
    y: y.slice(-2),
    M: M,
    MM: ("0" + M).slice(-2),
    D: D,
    DD: ("0" + D).slice(-2),
    d: d,
    dd: ("0" + d).slice(-2),
    H: H,
    HH: ("0" + H).slice(-2),
    h: String(parseInt(H) % 12 || 12),
    hh: ("0" + (parseInt(H) % 12 || 12)).slice(-2),
    m: m,
    mm: ("0" + m).slice(-2),
    s: s,
    ss: ("0" + s).slice(-2),
    SSS: ("00" + ms).slice(-3),
    a: parseInt(H) >= 12 ? "pm" : "am",
    A: parseInt(H) >= 12 ? "PM" : "AM",
  };

  const isZh = /zh/.test(navigator.language || "");
  const dayMap = isZh
    ? ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"]
    : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  map.ddd = dayMap[parseInt(d)].slice(0, 3);
  map.dddd = dayMap[parseInt(d)];

  return format.replace(/YYYY|YY|Y|yyyy|yy|y|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|SSS|a|A|ddd|dddd/g, (e) => map[e]);
}
