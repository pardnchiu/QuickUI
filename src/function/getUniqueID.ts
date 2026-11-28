let unique_id_map: Map<string, number> = new Map();

function getUniqueID(length: number): string {
  const char = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const len = char.length;
  let result = "";

  do {
    result = Array.from({ length }, (_) => char.charAt(Math.floor(Math.random() * len))).join("");
  } while (unique_id_map.has(result));

  unique_id_map.set(result, 1);

  return result;
}
