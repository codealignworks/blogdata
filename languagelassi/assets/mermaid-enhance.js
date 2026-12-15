/* Language Lassi: render <pre class="mermaid"> on the dark theme, keep wide diagrams readable, and add full-screen pan/zoom. */
import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
if (!window.__llMermaid) {
  window.__llMermaid = 1;
  const CFG = {
    startOnLoad: false, securityLevel: "strict", theme: "base", htmlLabels: false,
    themeVariables: {
      darkMode: true, background: "#1e293b", fontSize: "16px",
      fontFamily: "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",
      primaryColor: "#0f2a44", primaryTextColor: "#f1f5f9", primaryBorderColor: "#38bdf8",
      secondaryColor: "#2e1f4d", secondaryTextColor: "#f1f5f9", secondaryBorderColor: "#a78bfa",
      tertiaryColor: "#1f3a2e", tertiaryTextColor: "#f1f5f9", tertiaryBorderColor: "#34d399",
      lineColor: "#cbd5e1", textColor: "#e2e8f0", mainBkg: "#0f2a44", nodeBorder: "#38bdf8",
      clusterBkg: "#172033", clusterBorder: "#475569", titleColor: "#f1f5f9", edgeLabelBackground: "#1e293b",
      actorBkg: "#0f2a44", actorBorder: "#38bdf8", actorTextColor: "#f1f5f9", actorLineColor: "#94a3b8",
      signalColor: "#e2e8f0", signalTextColor: "#e2e8f0", labelBoxBkgColor: "#0f2a44", labelTextColor: "#f1f5f9",
      loopTextColor: "#e2e8f0", noteBkgColor: "#3b2f0b", noteTextColor: "#fef3c7", noteBorderColor: "#f59e0b",
      sequenceNumberColor: "#0f172a", labelColor: "#f1f5f9", stateBkg: "#0f2a44", transitionColor: "#cbd5e1",
      transitionLabelColor: "#e2e8f0", altBackground: "#172033",
      xyChart: { backgroundColor: "#1e293b", titleColor: "#f1f5f9", xAxisLabelColor: "#e2e8f0", xAxisTitleColor: "#e2e8f0",
                 xAxisTickColor: "#94a3b8", xAxisLineColor: "#94a3b8", yAxisLabelColor: "#e2e8f0", yAxisTitleColor: "#e2e8f0",
                 yAxisTickColor: "#94a3b8", yAxisLineColor: "#94a3b8", plotColorPalette: "#38bdf8,#a78bfa,#34d399,#f59e0b,#f472b6" },
      pie1: "#38bdf8", pie2: "#a78bfa", pie3: "#34d399", pie4: "#f59e0b", pie5: "#f472b6", pie6: "#fb7185",
      pieTitleTextColor: "#f1f5f9", pieSectionTextColor: "#0f172a", pieLegendTextColor: "#e2e8f0", pieStrokeColor: "#1e293b"
    },
    flowchart: { useMaxWidth: false, htmlLabels: false, wrappingWidth: 220 }, sequence: { useMaxWidth: false },
    state: { useMaxWidth: false }, class: { useMaxWidth: false }, er: { useMaxWidth: false }
  };
  mermaid.initialize(CFG);
  // Claim every diagram now (before any other Mermaid loader on the page, e.g. one in the blog theme with
  // startOnLoad) so nothing else renders them with different settings. Keep the source for our own render.
  const claimed = [...document.querySelectorAll("pre.mermaid:not([data-processed])")].map(pre => {
    pre.dataset.llSrc = pre.textContent; pre.setAttribute("data-processed", "true"); return pre; });
  const css = document.createElement("style");
  css.textContent = `
.ll-mm{position:relative;margin:1.5em 0;background:#1e293b;border:1px solid #334155;border-radius:10px}
.ll-mm-scroll{overflow-x:auto;padding:16px;text-align:center;-webkit-overflow-scrolling:touch}
.ll-mm-scroll svg{height:auto;display:inline-block}
pre.mermaid,pre.mermaid *,.ll-mm *,.ll-mm-ov *{letter-spacing:normal!important;word-spacing:normal!important;text-transform:none!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important}
pre.mermaid foreignObject p,pre.mermaid foreignObject div{margin:0!important;padding:0!important}
.ll-mm svg text,.ll-mm-ov svg text{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.ll-mm pre.mermaid{margin:0;background:none!important;border:0!important;padding:0!important;color:inherit}
.ll-mm-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;border-top:1px solid #334155;font:13px system-ui,sans-serif;color:#94a3b8}
.ll-mm .ll-mm-btn,.ll-mm-ov .ll-mm-btn{background:#0f172a!important;color:#e2e8f0!important;border:1px solid #475569!important;border-radius:6px!important;padding:4px 10px!important;margin:0!important;cursor:pointer;font:13px/1.4 system-ui,sans-serif!important;box-shadow:none!important;min-height:0!important;width:auto!important}
.ll-mm .ll-mm-btn:hover,.ll-mm-ov .ll-mm-btn:hover{border-color:#38bdf8!important;color:#38bdf8!important}
.ll-mm-ov{position:fixed;inset:0;z-index:99999;background:#0b1222;display:flex;flex-direction:column}
.ll-mm-ov-bar{display:flex;gap:8px;justify-content:flex-end;padding:10px 14px;border-bottom:1px solid #334155}
.ll-mm-ov-stage{flex:1;min-height:0}
.ll-mm-ov-stage svg{width:100%!important;height:100%!important;max-width:none!important;cursor:grab}
.ll-mm-ov-hint{color:#94a3b8;font:13px system-ui,sans-serif;margin-right:auto;align-self:center}`;
  document.head.appendChild(css);

  let panZoomLib;
  const loadPanZoom = () => panZoomLib || (panZoomLib = new Promise((ok, bad) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/svg-pan-zoom@3.6.2/dist/svg-pan-zoom.min.js";
    s.onload = () => ok(window.svgPanZoom); s.onerror = bad; document.head.appendChild(s);
  }));

  const openFull = async (svg, title) => {
    const ov = document.createElement("div");
    ov.className = "ll-mm-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", title || "Diagram");
    ov.innerHTML = `<div class="ll-mm-ov-bar"><span class="ll-mm-ov-hint">Scroll or pinch to zoom, drag to move</span>
<button class="ll-mm-btn" data-a="in">+</button><button class="ll-mm-btn" data-a="out">&minus;</button>
<button class="ll-mm-btn" data-a="fit">Fit</button><button class="ll-mm-btn" data-a="close">Close &#x2715;</button></div><div class="ll-mm-ov-stage"></div>`;
    const clone = svg.cloneNode(true);
    clone.removeAttribute("style"); clone.removeAttribute("width"); clone.removeAttribute("height");
    ov.querySelector(".ll-mm-ov-stage").appendChild(clone);
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    let pz = null;
    try { const lib = await loadPanZoom(); pz = lib(clone, { zoomEnabled: true, controlIconsEnabled: false, fit: true, center: true, minZoom: 0.3, maxZoom: 20, zoomScaleSensitivity: 0.3 }); } catch (e) {}
    let lastDist = 0;  // pinch zoom on touch screens
    clone.addEventListener("touchmove", ev => { if (pz && ev.touches.length === 2) { ev.preventDefault();
      const d = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
      if (lastDist) pz.zoomBy(d / lastDist); lastDist = d; } }, { passive: false });
    clone.addEventListener("touchend", () => { lastDist = 0; });
    const close = () => { pz && pz.destroy(); ov.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
    const onKey = e => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    ov.addEventListener("click", e => {
      const a = e.target.dataset && e.target.dataset.a;
      if (a === "close") close(); else if (pz && a === "in") pz.zoomIn(); else if (pz && a === "out") pz.zoomOut();
      else if (pz && a === "fit") { pz.resetZoom(); pz.fit(); pz.center(); }
    });
    ov.querySelector('[data-a="close"]').focus();
  };

  const enhance = pre => {
    const svg = pre.querySelector("svg");
    if (!svg || pre.closest(".ll-mm")) return;
    const wrap = document.createElement("figure"); wrap.className = "ll-mm";
    const scroll = document.createElement("div"); scroll.className = "ll-mm-scroll";
    pre.parentNode.insertBefore(wrap, pre); scroll.appendChild(pre); wrap.appendChild(scroll);
    // Natural size from the viewBox; never shrink text below ~70% of natural, scroll instead.
    const vb = (svg.getAttribute("viewBox") || "").split(/\s+/).map(Number);
    const natW = vb[2] || svg.getBoundingClientRect().width;
    const avail = scroll.clientWidth - 32;
    const w = natW <= avail ? natW : Math.max(avail, natW * 0.7);
    svg.style.maxWidth = "none"; svg.style.width = w + "px";
    const bar = document.createElement("div"); bar.className = "ll-mm-bar";
    bar.innerHTML = `<span>${w > avail ? "Wide diagram: scroll sideways or expand" : "Diagram"}</span><button class="ll-mm-btn" type="button">&#x2922; Expand</button>`;
    bar.querySelector("button").addEventListener("click", () => openFull(svg, svg.getAttribute("aria-roledescription")));
    wrap.appendChild(bar);
    scroll.addEventListener("dblclick", () => openFull(svg));
  };

  const run = async () => {
    const nodes = claimed.concat([...document.querySelectorAll("pre.mermaid:not([data-processed])")].map(pre => {
      pre.dataset.llSrc = pre.textContent; pre.setAttribute("data-processed", "true"); return pre; }));
    let n = 0;
    for (const pre of nodes) {
      mermaid.initialize(CFG);  // another loader may have changed the shared config
      try {
        const { svg, bindFunctions } = await mermaid.render("llmm" + (n++) + Date.now(), pre.dataset.llSrc);
        pre.innerHTML = svg; bindFunctions && bindFunctions(pre);
        enhance(pre);
      } catch (e) { console.warn("mermaid render failed", e); }
    }
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
}
