let svgObserver: any;

function setSvgListener() {
  if (svgObserver == null) {
    svgObserver = new IntersectionObserver(async (entries, _) => {
      for (let e of entries) {
        const dom = e.target;

        if (!e.isIntersecting) {
          continue;
        }

        const src = (dom.getAttribute("src") || "").trim();

        if (src.length < 1) {
          return;
        }

        await check200(src)
          .then((res: any) => {
            svgObserver.unobserve(dom);

            res
              .text()
              .then((txt: string) => {
                const elm = createElement("div") as Element;
                elm.innerHTML = txt;
                const svg = elm.children[0];

                svg.id = dom.id;
                (dom as any).classList.forEach((e: any) => (svg as any).classList.add(e));
                (svg as any).onclick = (dom as any).onclick;

                if ((dom as any).parentElement != null) {
                  ((dom as any).parentElement as any).insertBefore(svg, dom);
                }

                dom.remove();
              })
              .catch((err: Error) => {
                dom.innerHTML = "☒";
              });
          })
          .catch((err: Error) => {
            dom.innerHTML = "☒";
          });
      }
    });
  }
  for (let e of [].slice.call(document.body.querySelectorAll("temp-svg[src]:not([src=''])") || [])) {
    svgObserver.observe(e);
  }
}
