/* =========================================================
   MARCA: logo de Unisys dibujado en vector (SVG)
   ========================================================= */
const Brand = (function () {
  const TEAL = "#007173", GREEN = "#00E28B";
  const ICON = "M4 6h11v19a6 6 0 0 0 12 0V6h9v20a15 15 0 0 1-32 0z";
  function svg(opts = {}) {
    const bg = opts.bg === undefined ? TEAL : opts.bg;
    const color = opts.color || "#ffffff";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 44" role="img" aria-label="Unisys">` +
      (bg ? `<rect width="190" height="44" rx="${opts.radius ?? 6}" fill="${bg}"/>` : "") +
      `<g transform="translate(12,1)"><path d="${ICON}" fill="${GREEN}"/></g>` +
      `<text x="58" y="31" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700" fill="${color}">unisys</text></svg>`;
  }
  function iconSvg(color) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 44"><path transform="translate(0,-1)" d="${ICON}" fill="${color || GREEN}"/></svg>`;
  }
  const uri = s => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}")`;
  const css = {
    wall: `${uri(svg({ bg: null }))} center/86% auto no-repeat, ${TEAL}`,
    screen: `${uri(svg({ bg: null }))} center/80% auto no-repeat, linear-gradient(135deg, #004f51, ${TEAL})`,
    rug: `${uri(svg({ bg: null }))} center/70% auto no-repeat, ${TEAL}`,
    icon: `${uri(iconSvg())} center/60% auto no-repeat, ${TEAL}`,
    badgeImg: uri(iconSvg())
  };
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function drawCanvas(ctx, x, y, h, opts = {}) {
    const s = h / 44;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (opts.bg) { ctx.fillStyle = opts.bg; roundRect(ctx, 0, 0, 190, 44, 6); ctx.fill(); }
    ctx.save(); ctx.translate(12, 1); ctx.fillStyle = GREEN; ctx.fill(new Path2D(ICON)); ctx.restore();
    ctx.fillStyle = opts.color || "#ffffff";
    ctx.font = "700 30px Segoe UI, Arial, sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText("unisys", 58, 31);
    ctx.restore();
  }
  function drawIcon(ctx, x, y, h, color) {
    const s = h / 44;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = color || GREEN; ctx.fill(new Path2D(ICON));
    ctx.restore();
  }
  function mount() {
    document.querySelectorAll("[data-logo]").forEach(el => { el.innerHTML = svg(el.dataset.logo === "transparent" ? { bg: null } : {}); });
  }
  return { TEAL, GREEN, svg, css, drawCanvas, drawIcon, roundRect, mount };
})();
