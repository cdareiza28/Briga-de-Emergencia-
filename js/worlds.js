/* =========================================================
   MUNDOS: escenarios, muebles, objetos y obstáculos
   build() devuelve:
     markers   → posición de las pistas [x, altura, z, pared]
     colliders → obstáculos { x, z, w, d } que el jugador no atraviesa
     hazards   → zonas de peligro { x, z, r, msg }
     player    → elemento del personaje principal
     start     → posición inicial [x, z, giro]
   Paredes: back (z=-220), left (x=-320), right (x=320).
   Pared derecha: u → z = u.  Pared izquierda: u → z = -u.
   ========================================================= */
const Worlds = (function () {
  const { box, plane, group, person, shade } = E3D;

  let COL = [], HAZ = [], PLAYER = null, START = [0, 0, 0], FLOOR = null, V = null;
  const solid = (x, z, w, d) => { COL.push({ x, z, w, d }); };
  const hazard = (x, z, r, msg) => { HAZ.push({ x, z, r, msg }); };
  const quarter = ry => Math.abs(Math.round((ry || 0) / 90)) % 2 === 1;
  const solidR = (x, z, w, d, ry) => quarter(ry) ? solid(x, z, d, w) : solid(x, z, w, d);
  const sprite = (x, y, z, html, size) => V.sprite({ x, y, z, html, size });

  /* ---------- Habitación ---------- */
  function room(v, o) {
    const W = 640, D = 440, H = 190;
    const w = v.world;
    FLOOR = plane(w, { w: W, h: D, rx: 90, bg: o.floor, cls: "floor3" });
    const walls = {
      back:  `translate3d(0px,${-H / 2}px,${-D / 2}px)`,
      front: `translate3d(0px,${-H / 2}px,${D / 2}px) rotateY(180deg)`,
      left:  `translate3d(${-W / 2}px,${-H / 2}px,0px) rotateY(90deg)`,
      right: `translate3d(${W / 2}px,${-H / 2}px,0px) rotateY(-90deg)`
    };
    const size = { back: W, front: W, left: D, right: D };
    const base = o.base || "#334155";
    Object.keys(walls).forEach(k => {
      const f = E3D.el("f3 wall3", w);
      f.style.cssText = `width:${size[k]}px;height:${H}px;margin-left:${-size[k] / 2}px;margin-top:${-H / 2}px;transform:${walls[k]};` +
        `background:linear-gradient(0deg, ${base} 0 10px, transparent 10px), linear-gradient(180deg,#ffffff40,transparent 40%,#00000014), ${o.wall}`;
    });
    function deco(wall, u, vy, dw, dh, bg, html, cls) {
      const f = E3D.el("f3 wall3 deco3" + (cls ? " " + cls : ""), w);
      f.style.cssText = `width:${dw}px;height:${dh}px;margin-left:${-dw / 2}px;margin-top:${-dh / 2}px;` +
        `transform:${walls[wall]} translate3d(${u}px,${H / 2 - vy}px,2px);background:${bg}`;
      if (html) f.innerHTML = html;
      return f;
    }
    return { deco };
  }

  /* ---------- Muebles y objetos (cada uno registra su obstáculo) ---------- */
  const DARK = "#1f2937", METAL = "#94a3b8", WOOD = "#a16207";

  function desk(p, x, z, ry, color) {
    const c = color || "#d6c7a1", c2 = shade(c, 0.85);
    const g = group(p, { x, z, ry });
    box(g, { y: 40, w: 110, h: 5, d: 55, color: c });
    box(g, { x: -52, w: 5, h: 40, d: 50, color: METAL, skip: "rt" });
    box(g, { x: 35, w: 34, h: 40, d: 48, color: c2, skip: "t",
      front: `radial-gradient(circle at 50% 25%, ${shade(c, 0.5)} 0 2px, transparent 2.5px), radial-gradient(circle at 50% 75%, ${shade(c, 0.5)} 0 2px, transparent 2.5px), linear-gradient(180deg, ${c2} 0 48%, ${shade(c, 0.6)} 48% 52%, ${c2} 52%)` });
    solidR(x, z, 110, 55, ry);
  }
  function computer(p, x, z, ry) {
    const g = group(p, { x, y: 45, z, ry });
    box(g, { w: 4, h: 12, d: 4, color: DARK, skip: "lrt" });
    box(g, { y: 12, w: 44, h: 28, d: 3, color: DARK, front: Brand.css.screen, skip: "lr" });
    box(g, { z: 16, w: 34, h: 2, d: 11, color: "#374151", skip: "fblr", top: "repeating-linear-gradient(90deg,#4b5563 0 3px,#374151 3px 5px)" });
  }
  function tower(p, x, z) {
    box(p, { x, z, w: 16, h: 36, d: 34, color: "#111827", front: "linear-gradient(180deg,#1f2937 0 70%,#22c55e 70% 72%,#1f2937 72%)" });
    solid(x, z, 16, 34);
  }
  function chair(p, x, z, ry, color) {
    const g = group(p, { x, z, ry });
    const c = color || "#1e3a8a";
    box(g, { w: 4, h: 23, d: 4, color: METAL, skip: "lrt" });
    box(g, { y: 23, w: 30, h: 6, d: 30, color: c });
    box(g, { y: 29, z: -13, w: 30, h: 30, d: 5, color: c });
    solid(x, z, 24, 24);
  }
  function plant(p, x, z, s) {
    const g = group(p, { x, z, s: s || 1 });
    box(g, { w: 22, h: 22, d: 22, color: "#b45309", skip: "t" });
    box(g, { y: 22, w: 30, h: 40, d: 30, color: "#16a34a",
      front: "radial-gradient(circle at 30% 30%,#4ade80 0 20%,transparent 22%), radial-gradient(circle at 70% 60%,#22c55e 0 22%,transparent 24%), #16a34a",
      top: "radial-gradient(circle,#4ade80 0 40%,#22c55e 42%)" });
    solid(x, z, 30 * (s || 1), 30 * (s || 1));
  }
  function shelf(p, x, z, ry, tall) {
    const g = group(p, { x, z, ry });
    const H = tall || 120;
    const colors = ["#ef4444", "#3b82f6", "#eab308", "#10b981", "#8b5cf6", "#f97316"];
    const rows = [0, 1, 2].map(r => {
      const books = colors.map((c, i) => `${colors[(i + r) % 6]} ${i * 16.6}% ${i * 16.6 + 13}%, transparent ${i * 16.6 + 13}% ${(i + 1) * 16.6}%`).join(",");
      return `linear-gradient(90deg, ${books}) 4px ${8 + r * 31}%/72px 22px no-repeat`;
    }).join(",");
    box(g, { w: 80, h: H, d: 30, color: "#78350f", skip: "b",
      front: `${rows}, repeating-linear-gradient(180deg, #5b2a0c 0 ${H / 3 - 4}px, #78350f ${H / 3 - 4}px ${H / 3}px)` });
    solidR(x, z, 80, 34, ry);
  }
  function sofa(p, x, z, ry, color) {
    const g = group(p, { x, z, ry });
    const c = color || "#475569";
    box(g, { w: 120, h: 22, d: 45, color: c, top: `linear-gradient(90deg, ${shade(c, 1.15)} 0 49%, ${shade(c, 0.9)} 49% 51%, ${shade(c, 1.15)} 51%)` });
    box(g, { y: 22, z: -17, w: 120, h: 28, d: 12, color: shade(c, 0.9) });
    box(g, { x: -56, y: 22, w: 10, h: 14, d: 45, color: shade(c, 0.85), skip: "r" });
    box(g, { x: 56, y: 22, w: 10, h: 14, d: 45, color: shade(c, 0.85), skip: "l" });
    solidR(x, z, 120, 45, ry);
  }
  function table(p, x, z, w, d, color) {
    const g = group(p, { x, z });
    box(g, { y: 40, w, h: 5, d, color: color || "#e2e8f0" });
    box(g, { w: 14, h: 40, d: 14, color: METAL, skip: "t" });
    solid(x, z, w, d);
  }
  function extinguisher(p, x, z) {
    box(p, { x, z, w: 14, h: 48, d: 14, color: "#dc2626", top: DARK, front: "linear-gradient(180deg,#1f2937 0 12%,#dc2626 12% 36%,#fff 36% 54%,#dc2626 54%)" });
    solid(x, z, 16, 16);
  }
  function trash(p, x, z) { box(p, { x, z, w: 18, h: 24, d: 18, color: "#334155", top: "#111827" }); solid(x, z, 18, 18); }
  function waterCooler(p, x, z) {
    box(p, { x, z, w: 26, h: 88, d: 26, color: "#e5e7eb",
      front: "linear-gradient(180deg,#bae6fd 0 30%,#e5e7eb 30% 50%,#3b82f6 50% 54%,#e5e7eb 54% 58%,#ef4444 58% 62%,#e5e7eb 62%)", top: "#38bdf8" });
    solid(x, z, 26, 26);
  }
  function printer(p, x, z) {
    box(p, { x, z, w: 50, h: 57, d: 40, color: "#cbd5e1",
      front: "linear-gradient(180deg,#e2e8f0 0 20%,#cbd5e1 20% 70%,#94a3b8 70% 72%,#cbd5e1 72%)",
      top: "linear-gradient(90deg,#f8fafc 0 70%,#1f2937 70% 74%,#22c55e 74% 78%,#f8fafc 78%)" });
    solid(x, z, 50, 40);
  }
  function cable(p, x1, z1, x2, z2, color) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const ang = -Math.atan2(z2 - z1, x2 - x1) * 180 / Math.PI;
    const g = group(p, { x: (x1 + x2) / 2, z: (z1 + z2) / 2, ry: ang });
    box(g, { w: len, h: 3, d: 3, color: color || "#111827", skip: "lr" });
  }
  function rug(p, x, z, w, d, bg) { plane(p, { x, y: 0.5, z, w, h: d, rx: 90, bg }); }

  /* Anillo de peligro: el plano queda fijo en el piso y solo el anillo interior
     se anima (antes la animación movía todo el plano fuera de su lugar). */
  function ring(p, x, z, r, color) {
    plane(p, { x, y: 1, z, w: r * 2, h: r * 2, rx: 90, bg: "transparent", cls: "ring3",
      html: `<i class="ringi" style="--rc:${color}"></i>` });
  }
  function lamp(x, z) {
    if (!FLOOR) return;
    FLOOR.style.background = `radial-gradient(ellipse 90px 70px at ${x + 320}px ${z + 220}px, #fff7d633 0 30%, transparent 100%), ` + FLOOR.style.background;
  }
  function bottle(p, o) {
    return box(p, Object.assign({ w: 9, h: 22, d: 9, skip: "b" }, o, { front: `linear-gradient(180deg, ${o.color} 0 30%, #ffffff 30% 70%, ${o.color} 70%)` }));
  }
  function npc(p, o) {
    person(p, o);
    if (o.pose === "lying") solid(o.x, o.z, 80, 80); else solid(o.x, o.z, 30, 24);
  }

  /* ---------- Objetos de diseño ---------- */
  function filing(p, x, z, ry) {
    const g = group(p, { x, z, ry });
    box(g, { w: 40, h: 80, d: 34, color: "#64748b", skip: "b",
      front: "radial-gradient(circle at 50% 16%,#e2e8f0 0 3px,transparent 3.5px), radial-gradient(circle at 50% 49%,#e2e8f0 0 3px,transparent 3.5px), radial-gradient(circle at 50% 82%,#e2e8f0 0 3px,transparent 3.5px)," +
             "linear-gradient(180deg,#64748b 0 31%,#334155 31% 33%,#64748b 33% 64%,#334155 64% 66%,#64748b 66%)" });
    solidR(x, z, 40, 34, ry);
  }
  function vending(p, x, z, ry) {
    const g = group(p, { x, z, ry });
    box(g, { w: 56, h: 144, d: 40, color: "#1f2937", skip: "b",
      front: `${Brand.css.badgeImg} 50% 3%/14px 14px no-repeat, linear-gradient(180deg,#007173 0 10%,transparent 10%),` +
             "linear-gradient(90deg,transparent 0 70%,#111827 70%)," +
             "repeating-linear-gradient(180deg,#fde68a 0 6px,#f97316 6px 12px,#38bdf8 12px 18px,#1e293b 18px 24px) 4px 20px/62% 55% no-repeat," +
             "linear-gradient(180deg,#0f172a,#1f2937)" });
    solidR(x, z, 56, 40, ry);
  }
  function fridge(p, x, z, ry) {
    const g = group(p, { x, z, ry });
    box(g, { w: 60, h: 150, d: 50, color: "#e5e7eb", skip: "b",
      front: "linear-gradient(90deg, transparent 0 84%, #9ca3af 84% 87%, transparent 87%) 0 8%/100% 25% no-repeat, linear-gradient(90deg, transparent 0 84%, #9ca3af 84% 87%, transparent 87%) 0 60%/100% 40% no-repeat, linear-gradient(180deg,#e5e7eb 0 34%,#9ca3af 34% 35%,#e5e7eb 35%)" });
    solidR(x, z, 60, 50, ry);
  }
  function serverRack(p, x, z, ry) {
    const g = group(p, { x, z, ry });
    box(g, { w: 44, h: 140, d: 44, color: "#0b1220", skip: "b",
      front: "radial-gradient(circle at 85% 6px,#22c55e 0 1.5px,transparent 2px) 0 0/100% 12px, repeating-linear-gradient(180deg,#111827 0 10px,#1f2937 10px 12px)" });
    solidR(x, z, 44, 44, ry);
  }
  /* Perchero: más bajo y con la chaqueta colgada del gancho (antes atravesaba carteles) */
  function coatRack(p, x, z) {
    const g = group(p, { x, z });
    box(g, { w: 24, h: 3, d: 24, color: "#3f2a14" });
    box(g, { w: 4, h: 92, d: 4, color: "#78350f", skip: "lr" });
    box(g, { y: 88, w: 22, h: 3, d: 3, color: "#78350f" });
    box(g, { x: 4, y: 52, z: 4, w: 14, h: 36, d: 8, color: "#1e3a8a", skip: "t",
      front: "linear-gradient(90deg,#1e3a8a 0 46%,#172554 46% 54%,#1e3a8a 54%)" });
    solid(x, z, 24, 24);
  }
  function recycle(p, x, z, ry) {
    const g = group(p, { x, z, ry });
    box(g, { w: 66, h: 34, d: 20, color: "#334155",
      front: "linear-gradient(90deg,#f8fafc 0 32%,transparent 32% 34%,#111827 34% 66%,transparent 66% 68%,#16a34a 68%)",
      top: "linear-gradient(90deg,#cbd5e1 0 32%,#334155 32% 34%,#0b0f17 34% 66%,#334155 66% 68%,#15803d 68%)" });
    solidR(x, z, 66, 20, ry);
  }
  function cone(p, x, z) {
    box(p, { x, z, w: 14, h: 30, d: 14, color: "#f97316", front: "linear-gradient(180deg,#f97316 0 35%,#f8fafc 35% 55%,#f97316 55% 90%,#c2410c 90%)" });
    solid(x, z, 22, 22);
  }
  /* Aviso de piso mojado / precaución (tipo caballete) */
  function cautionSign(p, x, z, ry) {
    const g = group(p, { x, z, ry });
    const bg = "linear-gradient(180deg,#facc15 0 16%,transparent 16%), radial-gradient(circle at 50% 52%, #111 0 6px, transparent 7px), conic-gradient(from 150deg at 50% 32%, #111 0 60deg, transparent 0) 50% 40%/60% 46% no-repeat, #facc15";
    box(g, { w: 22, h: 38, d: 10, color: "#facc15", front: bg, back: bg, skip: "t" });
    solid(x, z, 24, 16);
  }
  function backpack(p, x, z, ry, color) {
    const c = color || "#334155";
    box(p, { x, z, ry, w: 18, h: 22, d: 11, color: c, front: `linear-gradient(180deg, ${c} 0 45%, ${shade(c, 0.75)} 45% 50%, ${c} 50%)` });
  }
  function mopBucket(p, x, z) {
    const g = group(p, { x, z });
    box(g, { w: 26, h: 22, d: 22, color: "#facc15", top: "#3b82f6" });
    const m = group(g, { x: 6, y: 20, rz: -12 });
    box(m, { w: 3, h: 80, d: 3, color: METAL, skip: "lr" });
    solid(x, z, 28, 24);
  }
  function toolbox(p, x, z, ry) {
    box(p, { x, z, ry, w: 34, h: 16, d: 16, color: "#dc2626", top: "linear-gradient(90deg,#b91c1c 0 40%,#111 40% 60%,#b91c1c 60%)" });
  }
  function cableReel(p, x, z) {
    box(p, { x, z, w: 26, h: 26, d: 14, color: "#f59e0b", front: "radial-gradient(circle,#111 0 4px,#f59e0b 5px 8px,#1f2937 9px 12px,#f59e0b 13px)" });
    solid(x, z, 26, 16);
  }

  /* Elementos de pared */
  const WIN = "linear-gradient(135deg,#bfdbfe 0 30%,#e0f2fe 30% 34%,#93c5fd 34% 70%,#e0f2fe 70% 73%,#60a5fa 73%)";
  function windowW(r, wall, u, w) {
    r.deco(wall, u, 115, (w || 110) + 10, 80, `linear-gradient(90deg, transparent 0 48%, #e2e8f0 48% 52%, transparent 52%) center/100% 70px no-repeat, ${WIN} center/calc(100% - 10px) 70px no-repeat, #e2e8f0`);
  }
  function door(r, wall, u) {
    r.deco(wall, u, 60, 64, 120, "radial-gradient(circle at 86% 55%,#facc15 0 3.5px,transparent 4px), linear-gradient(90deg,#78350f,#92400e)");
    r.deco(wall, u, 140, 74, 22, "#16a34a", '<div class="sign">🏃 SALIDA</div>');
    r.deco(wall, u + 50, 150, 26, 12, "linear-gradient(90deg,#f8fafc 0 30%,#fde047 30% 70%,#f8fafc 70%)", "", "framed");   // luz de emergencia
  }
  function poster(r, wall, u, vy, html, bg, w, h) {
    r.deco(wall, u, vy, w || 80, h || 50, bg || "#fef3c7", `<div class="poster">${html}</div>`, "framed");
  }
  function brigade(r, wall, u, vy) {
    poster(r, wall, u, vy, "🦺 BRIGADA DE<br>EMERGENCIAS<br><small>Línea interna</small>", "#fee2e2", 84, 52);
  }
  function logoWall(r, wall, u, vy, w) {
    const ww = w || 150;
    r.deco(wall, u, vy, ww, ww * 0.24, Brand.css.wall, "", "logo-wall");
  }
  function clock(r, wall, u, vy) {
    r.deco(wall, u, vy || 160, 30, 30, "linear-gradient(60deg, transparent 47%, #111 47% 53%, transparent 53%) center/14px 14px no-repeat, radial-gradient(circle,#fff 0 55%,#1f2937 56% 64%,transparent 65%)", "", "round");
  }
  function smokeDetector(r, wall, u) {
    r.deco(wall, u, 182, 18, 8, "radial-gradient(circle at 70% 50%,#ef4444 0 1.5px,transparent 2px), #f8fafc", "", "round");
  }
  function whiteboard(r, wall, u, vy, text) {
    r.deco(wall, u, vy, 120, 60, "#f8fafc", `<div class="wb">${text}</div>`, "framed board");
  }
  function frame(r, wall, u, vy, art) {
    const arts = {
      montana: "linear-gradient(160deg,#7dd3fc 0 45%,transparent 45%), linear-gradient(20deg,#16a34a 0 40%,#15803d 40% 55%,#7dd3fc 55%)",
      sol: "radial-gradient(circle at 70% 35%,#fde047 0 14%,transparent 15%), linear-gradient(180deg,#fb923c,#f472b6)",
      abstracto: "conic-gradient(from 30deg,#00E28B,#007173,#e8c463,#00E28B)"
    };
    r.deco(wall, u, vy, 46, 36, arts[art] || arts.montana, "", "frame");
  }
  function corkboard(r, wall, u, vy) {
    r.deco(wall, u, vy, 80, 50, "linear-gradient(#fde68a,#fde68a) 14% 22%/30% 34% no-repeat, linear-gradient(#bbf7d0,#bbf7d0) 84% 22%/30% 34% no-repeat, linear-gradient(#bfdbfe,#bfdbfe) 14% 80%/30% 34% no-repeat, linear-gradient(#fecaca,#fecaca) 84% 80%/30% 34% no-repeat, #b45309", "", "framed");
  }
  function evacMap(r, wall, u, vy) {
    r.deco(wall, u, vy, 60, 44, "#ecfdf5", '<div class="map"><b>USTED ESTÁ AQUÍ</b></div>', "framed");
  }

  /* Efectos */
  function fire(v, x, y, z) {
    for (let i = 0; i < 3; i++)
      v.sprite({ x: x + (i - 1) * 12, y: y + (i % 2) * 6, z: z + (i % 2) * 6, cls: "hz", html: '<span class="fire">🔥</span>', size: 34 + (i % 2) * 10, delay: i * 0.15 });
    for (let i = 0; i < 3; i++)
      v.sprite({ x: x + (i - 1) * 10, y: y + 30, z, cls: "hz", html: '<span class="smoke"></span>', delay: i });
    plane(v.world, { x, y: 0.8, z, w: 160, h: 160, rx: 90, bg: "radial-gradient(circle,#f9731655 0 25%,transparent 70%)", cls: "glow3" });
  }
  function sparks(v, x, y, z) {
    for (let i = 0; i < 3; i++)
      v.sprite({ x: x + (i - 1) * 14, y: y + (i % 2) * 10, z, cls: "hz", html: '<span class="spark">⚡</span>', size: 26, delay: i * 0.13 });
  }
  function vapor(v, x, y, z) {
    for (let i = 0; i < 3; i++)
      v.sprite({ x: x + (i - 1) * 25, y: y + 10, z, cls: "hz", html: '<span class="gascloud"></span>', delay: i });
  }
  function player(v, a, x, z, ry) {
    PLAYER = person(v.world, Object.assign({}, a, { x, z, ry, cls: "player" }));
    START = [x, z, ry];
  }

  const OFFICE_FLOOR = "repeating-linear-gradient(0deg,#cbd5e1 0 1px,transparent 1px 40px),repeating-linear-gradient(90deg,#cbd5e1 0 1px,transparent 1px 40px),#e2e8f0";
  const WOOD_FLOOR = "repeating-linear-gradient(90deg,#b45309 0 2px,#d97706 2px 38px,#c2690a 38px 40px)";
  const TILE_FLOOR = "repeating-conic-gradient(#f1f5f9 0 25%,#cbd5e1 0 50%) 0 0/40px 40px";

  /* ================= ESCENARIOS ================= */
  const builders = {

    incendio(v, a) {
      const w = v.world;
      const r = room(v, { floor: OFFICE_FLOOR, wall: "#f1f5f9" });
      windowW(r, "back", -235, 100);
      r.deco("back", -120, 112, 30, 30, "#dc2626", '<div class="sign big">🔔</div>');
      r.deco("back", -120, 134, 64, 16, "#dc2626", '<div class="sign small">ALARMA</div>');
      logoWall(r, "back", 40, 152, 160);
      frame(r, "back", 40, 105, "abstracto");
      poster(r, "back", 200, 125, "🗺️ RUTA DE<br>EVACUACIÓN", "#dcfce7");
      smokeDetector(r, "back", -60); smokeDetector(r, "back", 130);
      door(r, "right", -120);
      r.deco("right", -20, 88, 64, 18, "#dc2626", '<div class="sign small">🧯 EXTINTOR</div>');
      brigade(r, "right", 70, 128);
      frame(r, "right", 165, 125, "montana");
      whiteboard(r, "left", -20, 115, "📊 Indicadores<br>Tickets resueltos ✔");
      corkboard(r, "left", 120, 120);
      clock(r, "left", -150);
      lamp(-80, 40); lamp(160, 40);
      desk(w, -150, -40); computer(w, -150, -55); chair(w, -150, 5, 180);
      desk(w, 0, -40); computer(w, 0, -55); chair(w, 0, 5, 180);
      desk(w, -150, 120, 180); computer(w, -150, 135, 180); chair(w, -150, 75);
      desk(w, 0, 120, 180); computer(w, 0, 135, 180); chair(w, 0, 75);
      sprite(30, 46, -30, "☕", 14); sprite(-120, 46, 110, "📄", 14); sprite(-30, 46, 110, "🎧", 14); sprite(-25, 46, -30, "📒", 13);
      backpack(w, -205, 10, 20, "#7c3aed"); backpack(w, 30, 80, -10, "#0f766e");
      tower(w, -188, -40);
      shelf(w, -295, 60, 90);
      printer(w, 150, -195); plant(w, -295, -195); plant(w, 290, 195, 0.9);
      filing(w, 225, -200);
      recycle(w, -200, -205);
      coatRack(w, -295, -55);
      waterCooler(w, -290, 185); trash(w, -100, 30);
      extinguisher(w, 300, -20);
      rug(w, 150, 90, 140, 120, Brand.css.rug);
      npc(w, { gender: "mujer", hairStyle: "largo", hair: "#7c2d12", outfit: "falda", top: "#a855f7", bottom: "#334155", skin: "#c68642", x: 30, z: 50, ry: 200 });
      npc(w, { gender: "hombre", hairStyle: "corto", outfit: "camisa", top: "#0ea5e9", bottom: "#1f2937", skin: "#f1c27d", acc: "gafas", x: -40, z: 200, ry: 160 });
      fire(v, -188, 40, -40);
      ring(w, -188, -40, 48, "#ef4444");
      hazard(-188, -40, 46, "🔥 ¡Peligro! No te acerques al fuego: avisa a la brigada.");
      player(v, a, 150, 160, 200);
      return { humo: [-188, 130, -40], alarma: [-120, 146, -215, "back"], extintor: [318, 100, -20, "right"], salida: [318, 157, -120, "right"] };
    },

    inconsciente(v, a) {
      const w = v.world;
      const r = room(v, { floor: WOOD_FLOOR, wall: "#e0e7ff" });
      whiteboard(r, "back", -245, 115, "📅 Agenda<br>9:00 Reunión mensual");
      r.deco("back", -60, 112, 170, 90, "#111827", '<div class="tv">📊 Reunión mensual</div>');
      r.deco("back", 110, 98, 50, 60, "#16a34a", '<div class="sign">❤️<br>DEA</div>');
      frame(r, "back", 175, 120, "sol");
      logoWall(r, "back", 255, 150, 110);
      smokeDetector(r, "back", 40);
      windowW(r, "left", -90, 120);
      brigade(r, "left", 30, 130);
      door(r, "left", 140);
      frame(r, "right", -60, 120, "abstracto"); evacMap(r, "right", 60, 120);
      lamp(-60, -40); lamp(140, 80);
      rug(w, 120, 70, 200, 150, "repeating-linear-gradient(45deg,#334155 0 12px,#3f4c63 12px 24px)");
      table(w, -60, -60, 220, 100, "#f8fafc");
      box(w, { x: -60, y: 45, z: -60, w: 20, h: 8, d: 16, color: "#334155", front: "radial-gradient(circle at 80% 50%,#93c5fd 0 3px,#1e293b 3.5px)" });  // proyector
      [-150, -90, -30, 30].forEach(x => { chair(w, x, -135, 0, "#334155"); chair(w, x, 15, 180, "#334155"); });
      sprite(-140, 46, -60, "💻", 18); sprite(10, 46, -80, "📝", 13); sprite(-20, 46, -40, "🥤", 13);
      plant(w, 280, -195); plant(w, -295, -205); waterCooler(w, 290, 60); sofa(w, 220, 185, 180, "#64748b");
      vending(w, 292, -110, -90);
      table(w, 130, 195, 34, 34, "#78350f"); sprite(130, 46, 195, "📰", 14);
      backpack(w, 60, 150, 30, "#b45309");
      sprite(-100, 46, -25, "📱", 20);
      sprite(-150, 46, -70, "☕", 18);
      npc(w, { gender: "hombre", hairStyle: "corto", hair: "#111", outfit: "camisa", top: "#16a34a", bottom: "#1e3a8a", skin: "#8d5524", x: 120, y: 6, z: 70, ry: 90, pose: "lying" });
      ring(w, 120, 70, 70, "#ef4444");
      npc(w, { gender: "mujer", hairStyle: "cola", hair: "#a16207", outfit: "pantalon", top: "#f59e0b", bottom: "#374151", skin: "#f1c27d", x: -200, z: 160, ry: 40 });
      player(v, a, 10, 160, 180);
      return { entorno: [-180, 40, 100], persona: [120, 60, 70], telefono: [-100, 70, -25], dea: [110, 134, -215, "back"] };
    },

    herida(v, a) {
      const w = v.world;
      const r = room(v, { floor: TILE_FLOOR, wall: "#fef9c3" });
      logoWall(r, "back", -200, 155, 140);
      r.deco("back", -40, 120, 66, 44, "#ffffff", '<div class="sign red">✚<br>BOTIQUÍN</div>', "framed");
      windowW(r, "back", 90, 130);
      r.deco("back", 90, 115, 130, 70, "linear-gradient(35deg, transparent 48%, #fff 49% 50%, transparent 51%), linear-gradient(-60deg, transparent 47%, #fff 48% 49%, transparent 50%)");
      r.deco("back", 255, 130, 90, 40, "#7c2d12", '<div class="sign">☕ CAFETERÍA</div>', "framed");
      smokeDetector(r, "back", -120);
      brigade(r, "right", -130, 128);
      door(r, "right", 10);
      r.deco("right", 140, 120, 80, 60, "#1f2937", '<div class="menu">MENÚ<br>☕ Tinto<br>🥐 Pan<br>🥤 Jugo</div>', "framed");
      frame(r, "left", 0, 120, "sol");
      r.deco("left", -110, 110, 40, 30, "#f8fafc", '<div class="sign dark">🧻</div>', "framed");    // dispensador de toallas
      lamp(40, 40); lamp(-170, 110);
      const g = group(w, { x: -190, z: -190 });
      box(g, { w: 204, h: 65, d: 54, color: "#e5e7eb", skip: "b", top: "#334155",
        front: "linear-gradient(180deg,#334155 0 8%,transparent 8%), repeating-linear-gradient(90deg,#d1d5db 0 2px,#e5e7eb 2px 50px)" });
      box(g, { y: 65, x: -60, w: 30, h: 22, d: 22, color: "#f8fafc", skip: "b", front: "linear-gradient(90deg,#111827 0 70%,#cbd5e1 70%)" });
      box(g, { y: 65, x: 10, w: 20, h: 26, d: 18, color: "#1f2937", skip: "b", front: "linear-gradient(180deg,#1f2937 0 55%,#b45309 55% 75%,#1f2937 75%)" });  // cafetera
      solid(-190, -190, 204, 54);
      sprite(-150, 72, -180, "☕", 14); sprite(-230, 72, -180, "🍌", 14); sprite(-100, 72, -180, "🥫", 13);
      table(w, 20, 80, 120, 80, "#fde68a");
      chair(w, 20, 140, 180, "#b91c1c"); chair(w, 20, 20, 0, "#b91c1c");
      sprite(0, 48, 80, "🥤", 14); sprite(40, 48, 70, "🥪", 14);
      table(w, -170, 110, 80, 60, "#fde68a");
      chair(w, -170, 160, 180, "#b91c1c"); sprite(-170, 48, 110, "🍎", 13);
      vending(w, 225, -198, 0);
      fridge(w, 290, -110, -90);
      plant(w, 290, 60); trash(w, 285, 185); waterCooler(w, -295, 185);
      recycle(w, 200, 195, 180);
      cautionSign(w, 105, -95, 20);
      plane(w, { x: 58, y: 0.8, z: -142, w: 90, h: 60, rx: 90, bg: "linear-gradient(37deg,transparent 45%,#bae6fd 45% 52%,transparent 52%) 10% 20%/30% 40% no-repeat, linear-gradient(-20deg,transparent 40%,#bae6fd 40% 55%,transparent 55%) 70% 30%/30% 40% no-repeat, linear-gradient(70deg,transparent 40%,#bae6fd 40% 55%,transparent 55%) 40% 80%/30% 40% no-repeat, linear-gradient(10deg,transparent 45%,#e0f2fe 45% 52%,transparent 52%) 85% 85%/25% 30% no-repeat" });
      hazard(58, -142, 34, "⚠️ ¡Cuidado con los vidrios! Rodéalos y avisa a la brigada.");
      npc(w, { gender: "hombre", hairStyle: "peinado", hair: "#3f2a14", outfit: "polo", top: "#0f766e", bottom: "#1e40af", skin: "#e0ac69", x: 160, z: -40, ry: -30, cls: "hurt" });
      v.sprite({ x: 176, y: 34, z: -28, cls: "hz", html: '<span class="drop">🩸</span>', size: 16 });
      plane(w, { x: 178, y: 1, z: -22, w: 30, h: 12, rx: 90, bg: "radial-gradient(ellipse,#b91c1c 0 60%,transparent 64%)" });
      ring(w, 160, -40, 50, "#ef4444");
      npc(w, { gender: "mujer", hairStyle: "mono", hair: "#1c1917", outfit: "vestido", top: "#0891b2", skin: "#c68642", x: -250, z: 40, ry: 70 });
      player(v, a, -80, 150, 150);
      return { vidrios: [55, 30, -140], botiquin: [-40, 148, -215, "back"], herida: [170, 112, -35] };
    },

    electrico(v, a) {
      const w = v.world;
      const r = room(v, { floor: "repeating-linear-gradient(45deg,#57534e 0 6px,#44403c 6px 12px)", wall: "#d6d3d1", base: "#facc15" });
      r.deco("back", -190, 95, 90, 110, "#64748b", '<div class="panel">⚡ TABLERO<br>ELÉCTRICO<div class="switches"></div></div>');
      r.deco("back", -190, 160, 110, 14, "repeating-linear-gradient(45deg,#facc15 0 10px,#111 10px 20px)");
      logoWall(r, "back", -15, 160, 130);
      r.deco("back", 120, 125, 84, 56, "#facc15", '<div class="sign dark">⚠️ RIESGO<br>ELÉCTRICO</div>', "framed");
      r.deco("back", 270, 110, 54, 54, "#dc2626", '<div class="sign">🧯<br>GABINETE</div>', "framed");
      r.deco("back", 60, 120, 40, 30, "#f8fafc", '<div class="sign dark">🦺 EPP</div>', "framed");
      brigade(r, "right", -110, 128);
      door(r, "right", 50);
      r.deco("right", 160, 130, 70, 46, "#facc15", '<div class="sign dark">⚡ ALTO<br>VOLTAJE</div>', "framed");
      r.deco("left", 100, 120, 70, 46, "#1e3a8a", '<div class="sign">🖧 SALA<br>DE EQUIPOS</div>', "framed");
      box(w, { x: 230, z: -185, w: 74, h: 54, d: 40, color: "#b91c1c", skip: "b", top: "#1f2937",
        front: "linear-gradient(180deg,#1f2937 0 8%,transparent 8%), repeating-linear-gradient(180deg,#b91c1c 0 14px,#7f1d1d 14px 16px)" });
      solid(230, -185, 74, 40);
      box(w, { x: 230, y: 54, z: -185, w: 34, h: 16, d: 16, color: "#dc2626", top: "linear-gradient(90deg,#b91c1c 0 40%,#111 40% 60%,#b91c1c 60%)" });
      sprite(205, 56, -180, "⛑️", 18);
      box(w, { x: -22, z: -195, w: 70, h: 30, d: 30, color: "#b45309", skip: "b", front: "linear-gradient(90deg,#b45309 0 49%,#78350f 49% 51%,#b45309 51%)" });
      box(w, { x: -25, y: 30, z: -195, w: 34, h: 30, d: 30, color: "#d97706", skip: "b" });
      solid(-22, -195, 70, 30);
      serverRack(w, -292, 30, 90); serverRack(w, -292, 78, 90);
      cableReel(w, -250, -150);
      cable(w, -190, -215, -120, -60);
      cable(w, -120, -60, 50, 25);
      cable(w, -190, -215, -260, 40, "#1e3a8a");
      const lad = group(w, { x: -280, z: 150, ry: 20 });
      box(lad, { w: 40, h: 130, d: 3, color: METAL, skip: "lrt",
        front: "linear-gradient(90deg,#94a3b8 0 12%,transparent 12% 88%,#94a3b8 88%), repeating-linear-gradient(0deg,transparent 0 19px,#94a3b8 19px 22px)",
        back: "linear-gradient(90deg,#64748b 0 12%,transparent 12% 88%,#64748b 88%), repeating-linear-gradient(0deg,transparent 0 19px,#64748b 19px 22px)" });
      solid(-280, 150, 44, 20);
      const broom = group(w, { x: -20, z: 140, rz: 20 });
      box(broom, { w: 5, h: 110, d: 5, color: WOOD, skip: "t" }); box(broom, { w: 30, h: 12, d: 8, color: "#a3a3a3" });
      solid(-20, 140, 30, 12);
      cone(w, 230, 170); cone(w, 175, 120);
      plane(w, { x: 90, y: 0.6, z: 70, w: 130, h: 80, rx: 90, bg: "radial-gradient(ellipse,#60a5fa99 0 55%,transparent 70%)" });
      npc(w, { gender: "hombre", hairStyle: "corto", outfit: "polo", top: "#ea580c", bottom: "#1e3a8a", skin: "#c68642", acc: "gorra", accColor: "#1d4ed8", x: 70, z: 30, ry: -20, cls: "shock" });
      sparks(v, 48, 20, 28);
      ring(w, 70, 32, 56, "#facc15");
      hazard(70, 35, 52, "⚡ ¡Peligro! No toques a tu compañero ni pises el agua: la energía sigue activa.");
      hazard(100, 75, 42, "💧 El agua conduce la electricidad. No la pises.");
      player(v, a, -150, 110, 150);
      return { charco: [130, 25, 95], cable: [-60, 35, -20], tablero: [-190, 172, -215, "back"], escoba: [-5, 125, 140] };
    },

    sismo(v, a) {
      const w = v.world;
      const r = room(v, { floor: OFFICE_FLOOR, wall: "#ede9fe" });
      logoWall(r, "back", -185, 168, 130);
      clock(r, "back", -60, 165);
      windowW(r, "back", 100, 170);
      poster(r, "back", 255, 125, "🌎 PLAN DE<br>EMERGENCIA", "#e0f2fe");
      smokeDetector(r, "back", -10);
      door(r, "right", -120);
      poster(r, "right", 10, 128, "🌎 PUNTO DE<br>ENCUENTRO", "#dcfce7");
      frame(r, "right", 120, 125, "montana");
      evacMap(r, "right", 190, 120);
      windowW(r, "left", 60, 110);
      whiteboard(r, "left", -110, 115, "✅ Simulacro<br>Agacharse · Cubrirse · Sujetarse");
      lamp(0, 60); lamp(-150, 120);
      shelf(w, -230, -195, 0, 140); shelf(w, -140, -195, 0, 140);
      desk(w, 60, 40, 0, "#c4b5a0"); computer(w, 60, 25); chair(w, 60, 90, 180);
      desk(w, -120, 90, 0, "#c4b5a0"); computer(w, -120, 75); chair(w, -120, 140, 180);
      sprite(95, 46, 50, "📄", 14); sprite(-90, 46, 100, "☕", 14);
      backpack(w, -60, 120, 0, "#16a34a");
      sprite(-40, 2, -140, "📚", 18); sprite(-95, 2, -150, "🗂️", 16);     // objetos caídos en el piso
      plant(w, 290, 190); printer(w, 290, 80);
      filing(w, 230, -200);
      waterCooler(w, -40, -205);
      coatRack(w, -295, 195);
      [[-230, 120, -170], [-140, 110, -170]].forEach(([x, y, z], i) =>
        v.sprite({ x, y, z, cls: "hz", html: '<span class="fall">' + ["📦", "📚"][i] + "</span>", size: 28, delay: i * 0.5 }));
      npc(w, { gender: "hombre", hairStyle: "rapado", hair: "#111", outfit: "camisa", top: "#64748b", bottom: "#1f2937", skin: "#8d5524", x: -185, y: 6, z: -110, ry: 0, pose: "lying", cls: "hurt" });
      box(w, { x: -150, z: -120, w: 26, h: 20, d: 22, ry: 25, color: "#b45309", front: "linear-gradient(90deg,#b45309 0 45%,#d6a04a 45% 55%,#b45309 55%)" });
      npc(w, { gender: "mujer", hairStyle: "largo", hair: "#1c1917", outfit: "vestido", top: "#be123c", skin: "#f1c27d", x: 200, z: 140, ry: -120 });
      ring(w, 60, 40, 72, "#22c55e");
      player(v, a, 120, 170, 200);
      return { mesa: [60, 85, 40], ventanas: [100, 160, -215, "back"], estanteria: [-185, 60, -110], salida: [318, 157, -120, "right"] };
    },

    quimico(v, a) {
      const w = v.world;
      const r = room(v, { floor: TILE_FLOOR, wall: "#e0f2fe" });
      logoWall(r, "back", -235, 160, 120);
      r.deco("back", -60, 160, 120, 20, "repeating-linear-gradient(90deg,#d6d3d1 0 18px,#a8a29e 18px 20px)");
      brigade(r, "back", 100, 125);
      poster(r, "back", 215, 125, "🧪 KIT DE<br>DERRAMES<br><small>Solo personal capacitado</small>", "#fef9c3", 88, 52);
      r.deco("back", 280, 100, 34, 40, "#16a34a", '<div class="sign">💧<br>LAVA<br>OJOS</div>', "framed");
      windowW(r, "left", -40, 130);
      door(r, "left", 130);
      r.deco("left", -150, 120, 80, 50, "linear-gradient(#fde68a,#fde68a) 14% 22%/30% 34% no-repeat, linear-gradient(#bbf7d0,#bbf7d0) 84% 22%/30% 34% no-repeat, linear-gradient(#bfdbfe,#bfdbfe) 14% 80%/30% 34% no-repeat, #b45309", "", "framed");
      r.deco("right", 60, 120, 80, 60, "#1f2937", '<div class="menu">MENÚ<br>☕ Tinto<br>🥪 Sándwich<br>🍎 Fruta</div>', "framed");
      frame(r, "right", 170, 120, "abstracto");
      lamp(0, 40); lamp(110, 120);
      const k = group(w, { x: -120, z: -190 });
      box(k, { w: 264, h: 65, d: 54, color: "#fafaf9", skip: "b", top: "#57534e",
        front: "linear-gradient(180deg,#57534e 0 8%,transparent 8%), repeating-linear-gradient(90deg,#d6d3d1 0 2px,#fafaf9 2px 64px)" });
      box(k, { x: -90, y: 65, w: 34, h: 24, d: 26, color: "#f8fafc", skip: "b", front: "linear-gradient(90deg,#111827 0 70%,#cbd5e1 70%)" });
      box(k, { x: -20, y: 65, w: 22, h: 34, d: 22, color: "#1f2937", skip: "b", front: "linear-gradient(180deg,#1f2937 0 55%,#b45309 55% 75%,#1f2937 75%)" });
      solid(-120, -190, 264, 54);
      [-10, 0].forEach((x, i) => sprite(-80 + x, 72, -175, i ? "☕" : "🥤", 14));
      fridge(w, 285, -80, -90);
      vending(w, 292, 40, -90);
      table(w, 110, 90, 110, 80, "#fef3c7");
      chair(w, 50, 90, 90, "#0f766e"); chair(w, 170, 90, -90, "#0f766e");
      sprite(110, 48, 90, "🍎", 18); sprite(85, 48, 80, "🥪", 14);
      plant(w, -290, 190); trash(w, 290, 170);
      recycle(w, 200, 195, 180);
      const cart = group(w, { x: 60, z: -110 });
      box(cart, { w: 62, h: 48, d: 36, color: "#64748b", top: "#334155", front: "linear-gradient(180deg,#334155 0 8%,#64748b 8% 85%,#334155 85%)" });
      bottle(cart, { x: -18, y: 48, color: "#2563eb" });
      bottle(cart, { x: -4, y: 48, color: "#facc15" });
      bottle(cart, { x: 10, y: 48, color: "#16a34a" });
      solid(60, -110, 66, 36);
      mopBucket(w, 110, -140);
      cautionSign(w, 60, -25, -20);
      cone(w, 120, -30);
      box(w, { x: -10, z: -70, w: 22, h: 9, d: 9, ry: 30, color: "#a855f7", front: "linear-gradient(90deg,#a855f7 0 30%,#fff 30% 70%,#a855f7 70%)" });
      box(w, { x: -50, z: -95, w: 22, h: 9, d: 9, ry: -50, color: "#06b6d4", front: "linear-gradient(90deg,#06b6d4 0 30%,#fff 30% 70%,#06b6d4 70%)" });
      plane(w, { x: -30, y: 0.6, z: -80, w: 150, h: 100, rx: 90, bg: "radial-gradient(ellipse,#a78bfabb 0 35%,#67e8f988 50%,transparent 70%)" });
      [[-30, -140], [-30, -20]].forEach(([x, z]) =>
        box(w, { x, z, y: 30, w: 160, h: 4, d: 1, color: "#facc15", skip: "lrt", front: "repeating-linear-gradient(45deg,#facc15 0 8px,#111 8px 16px)", back: "repeating-linear-gradient(45deg,#facc15 0 8px,#111 8px 16px)" }));
      vapor(v, -30, 20, -80);
      ring(w, -30, -80, 70, "#a855f7");
      hazard(-30, -80, 62, "🧪 ¡Vapor irritante! No te acerques al derrame: avisa a la brigada.");
      npc(w, { gender: "hombre", hairStyle: "corto", hair: "#111", outfit: "polo", top: "#0e7490", bottom: "#334155", skin: "#c68642", acc: "gorra", accColor: "#0e7490", x: -150, z: 10, ry: 40, cls: "hurt" });
      npc(w, { gender: "mujer", hairStyle: "cola", hair: "#111", outfit: "falda", top: "#7c3aed", bottom: "#374151", skin: "#8d5524", x: -190, z: 150, ry: 60 });
      player(v, a, 180, 170, 220);
      return { derrame: [-30, 35, -80], persona: [-150, 118, 10], etiqueta: [60, 95, -110], ventana: [-318, 161, 40, "left"], salida: [-318, 157, -130, "left"] };
    }
  };

  function preview(v, avatar, pose) {
    v.clear();
    plane(v.world, { w: 170, h: 170, rx: 90, bg: "radial-gradient(circle,#0f5f61 0 58%,#00E28B55 60%,transparent 63%)" });
    person(v.world, Object.assign({}, avatar, { cls: "player", pose: pose || "stand" }));
  }

  function build(v, id, avatar) {
    v.clear();
    COL = []; HAZ = []; PLAYER = null; START = [0, 0, 0]; FLOOR = null; V = v;
    const markers = builders[id](v, avatar);
    return { markers, colliders: COL, hazards: HAZ, player: PLAYER, start: START };
  }

  return { build, preview };
})();
