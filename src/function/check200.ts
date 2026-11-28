async function check200(path: string, isImg: Boolean = false) {
  // 先檢查是否可訪問
  try {
    await fetch(path, {
      method: "HEAD",
      mode: "cors", // 明確指定 CORS mode
    });
    // 如果能走到這一步，代表不是跨域問題
    // 那麼再判斷是否 404
    return await realFetch(path, isImg);
  } catch (err) {
    throw err;
  }
}

// 實際的 fetch 邏輯
async function realFetch(path: string, isImg: Boolean) {
  return new Promise(async (cb, rej) => {
    try {
      const response = await fetch(path);

      if (response.ok) {
        const contentType = response.headers.get("Content-Type");
        if (contentType && contentType.startsWith("image")) {
          if (contentType == "image/svg+xml" && !isImg) {
            cb(response);
            return;
          }
          const blob = await response.blob();
          const img = new Image();
          const src = URL.createObjectURL(blob);
          img.src = src;
          img.crossOrigin = "anonymous";
          img.onload = (_) =>
            cb({
              src: src,
              img: img,
            });
          img.onerror = (err) => {
            URL.revokeObjectURL(src);
            throw err;
          };
        } else {
          cb(response);
        }
      } else {
        rej(new Error(`HTTP error`));
      }
    } catch (err) {
      rej(err);
    }
  });
}
