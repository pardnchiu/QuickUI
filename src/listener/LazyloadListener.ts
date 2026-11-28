let lazyloadObserver: any;

function setLazyloadListener() {
  if (lazyloadObserver == null) {
    lazyloadObserver = new IntersectionObserver((entries, _) => {
      const toLoad: { dom: HTMLImageElement; src: string }[] = [];

      for (let e of entries) {
        const dom = e.target as HTMLImageElement;

        if (!e.isIntersecting) {
          continue;
        }

        lazyloadObserver.unobserve(dom);

        const src = (dom.getAttribute("lazyload") || "").trim();
        if (src.length > 0) {
          toLoad.push({ dom, src });
        }
      }

      // 批量處理圖片載入
      Promise.all(
        toLoad.map(({ dom, src }) =>
          check200(src, true)
            .then((res: any) => {
              dom.src = res.src;
            })
            .catch((err) => {
              if ((err instanceof TypeError && err.message.includes("Load failed")) || err instanceof Event) {
                dom.src = src;
              } else {
                dom.src = "https://cdn.jsdelivr.net/gh/pardnchiu/PDRenderKit@latest/static/image/404.svg";
              }
            })
            .finally(() => {
              dom.removeAttribute("lazyload");
            }),
        ),
      );
    });
  }

  const images = document.body.querySelectorAll("img[lazyload]:not([lazyload=''])");

  for (let e of Array.from(images)) {
    lazyloadObserver.observe(e);
  }
}
