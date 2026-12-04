/* =========================================================
   MOTOR 3D LIGERO (CSS 3D) - Emergencias: Casos Reales
   No necesita librerías ni internet.
   Ejes: X = derecha, Y = arriba, Z = hacia la cámara.

   Modo EQUILIBRADO (buena calidad y buenos FPS):
   - Las caras muy delgadas (menos de 2 px) no se crean.
   - Las caras que nunca se ven (pegadas a paredes o al cuerpo) se omiten.
   - La cámara solo se redibuja cuando realmente cambia.
   - Las pistas y el clic en el piso se calculan con matemáticas.
   ========================================================= */
const E3D = (function () {

  /* Aclara u oscurece un color. Acepta "#rrggbb" y "rgb(r,g,b)" */
  function shade(col, f) {
    let r, g, b;
    if (col[0] === "#") {
      const n = parseInt(col.slice(1), 16);
      r = n >> 16; g = (n >> 8) & 255; b = n & 255;
    } else {
      const m = col.match(/\d+(\.\d+)?/g) || [128, 128, 128];
      r = +m[0]; g = +m[1]; b = +m[2];
    }
    const k = v => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f)));
    return `rgb(${k(r)},${k(g)},${k(b)})`;
  }

  function el(cls, parent, tag) {
    const d = document.createElement(tag || "div");
    d.className = cls;
    if (parent) parent.appendChild(d);
    return d;
  }

  function face(parent, w, h, transform, bg, cls) {
    const f = el("f3" + (cls ? " " + cls : ""), parent);
    f.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px;margin-top:${-h / 2}px;transform:${transform};background:${bg}`;
    return f;
  }

  /* Caja 3D. y = altura de la base (0 = piso).
     o.skip: caras que no se crean (f=frente, b=atrás, l=izq, r=der, t=arriba)
     o.bottom: crea también la cara de abajo (suelas, palmas) cuando hace falta */
  const MIN = 2;
  function box(parent, o) {
    const { x = 0, y = 0, z = 0, w, h, d, color = "#999999" } = o;
    const skip = o.skip || "";
    const b = el("b3" + (o.cls ? " " + o.cls : ""), parent);
    b.style.transform = `translate3d(${x}px,${-(y + h / 2)}px,${z}px)` + (o.ry ? ` rotateY(${o.ry}deg)` : "");
    const wideFace = w >= MIN && h >= MIN, sideFace = d >= MIN && h >= MIN, topFace = w >= MIN && d >= MIN;
    if (wideFace && !skip.includes("f")) face(b, w, h, `translateZ(${d / 2}px)`, o.front || shade(color, 0.92));
    if (wideFace && !skip.includes("b") && d >= MIN) face(b, w, h, `rotateY(180deg) translateZ(${d / 2}px)`, o.back || shade(color, 0.72));
    if (sideFace && !skip.includes("r") && w >= MIN) face(b, d, h, `rotateY(90deg) translateZ(${w / 2}px)`, o.right || shade(color, 0.68));
    if (sideFace && !skip.includes("l") && w >= MIN) face(b, d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, o.left || shade(color, 0.82));
    if (topFace && !skip.includes("t") && h >= MIN) face(b, w, d, `rotateX(90deg) translateZ(${h / 2}px)`, o.top || shade(color, 1.15));
    if (o.bottom && topFace) face(b, w, d, `rotateX(-90deg) translateZ(${h / 2}px)`, o.bottom === true ? shade(color, 0.6) : o.bottom);
    return b;
  }

  function plane(parent, o) {
    const f = face(parent, o.w, o.h,
      `translate3d(${o.x || 0}px,${-(o.y || 0)}px,${o.z || 0}px) rotateX(${o.rx || 0}deg) rotateY(${o.ry || 0}deg)`,
      o.bg || "#888", o.cls);
    if (o.html) f.innerHTML = o.html;
    return f;
  }

  function group(parent, o = {}) {
    const g = el("g3" + (o.cls ? " " + o.cls : ""), parent);
    g.style.transform =
      `translate3d(${o.x || 0}px,${-(o.y || 0)}px,${o.z || 0}px) rotateY(${o.ry || 0}deg) rotateX(${o.rx || 0}deg) rotateZ(${o.rz || 0}deg) scale(${o.s || 1})`;
    return g;
  }

  /* ---------- Rostros ---------- */
  function svgUri(s) { return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}")`; }

  function happyFace(skin, female) {
    const lips = female ? "#be185d" : "#9f1239";
    const lashes = female
      ? `<path d="M5 8.6 L4 7.6 M6.4 8 L6 6.9 M17.6 8 L18 6.9 M19 8.6 L20 7.6" stroke="#111827" stroke-width=".7" stroke-linecap="round"/>`
      : "";
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">` +
      `<path d="M4.6 6.4 Q7.2 4.6 9.6 6.2 M14.4 6.2 Q16.8 4.6 19.4 6.4" stroke="#3b2414" stroke-width=".9" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="7.2" cy="10" rx="1.9" ry="2.2" fill="#1f2937"/>` +
      `<ellipse cx="16.8" cy="10" rx="1.9" ry="2.2" fill="#1f2937"/>` +
      `<circle cx="7.9" cy="9.2" r=".7" fill="#fff"/><circle cx="17.5" cy="9.2" r=".7" fill="#fff"/>` +
      lashes +
      `<ellipse cx="4.6" cy="14.6" rx="2" ry="1.3" fill="#fb7185" opacity=".55"/>` +
      `<ellipse cx="19.4" cy="14.6" rx="2" ry="1.3" fill="#fb7185" opacity=".55"/>` +
      `<path d="M7.6 14.6 Q12 15.6 16.4 14.6 Q15.6 19.6 12 19.8 Q8.4 19.6 7.6 14.6 Z" fill="${lips}"/>` +
      `<path d="M8 14.9 Q12 15.9 16 14.9 L15.7 16.1 Q12 16.9 8.3 16.1 Z" fill="#fff"/>` +
      `<ellipse cx="12" cy="18.6" rx="2.1" ry="1" fill="#fb7185"/>` +
      `</svg>`;
    return `${svgUri(svg)} center/100% 100% no-repeat, ${skin}`;
  }

  function neutralFace(skin, female) {
    const lips = female ? "#be185d" : "#7f1d1d";
    const lashes = female
      ? `linear-gradient(170deg, transparent 33%, #111 33% 36%, transparent 36%) 4px 0/7px 100% no-repeat,` +
        `linear-gradient(190deg, transparent 33%, #111 33% 36%, transparent 36%) 13px 0/7px 100% no-repeat,` +
        `radial-gradient(circle at 22% 62%, #fda4af88 0 3px, transparent 3.5px), radial-gradient(circle at 78% 62%, #fda4af88 0 3px, transparent 3.5px),`
      : "";
    const mouth = female
      ? `radial-gradient(ellipse 5px 2.2px at 50% 75%, ${lips} 0 100%, transparent 100%),`
      : `radial-gradient(ellipse 4px 1.2px at 50% 76%, ${lips} 0 100%, transparent 100%),`;
    return lashes +
      `radial-gradient(circle at 30% 44%, #1f2937 0 2.2px, transparent 2.8px),` +
      `radial-gradient(circle at 70% 44%, #1f2937 0 2.2px, transparent 2.8px),` +
      mouth + skin;
  }

  const MALE_HAIR = ["corto", "peinado", "rapado"];
  const FEMALE_HAIR = ["largo", "cola", "mono"];

  /* =========================================================
     PERSONAJE (tu personaje tiene rostro alegre y carnet)
     Hombre → peinado: corto | peinado | rapado ; ropa: camisa | polo
     Mujer  → peinado: largo | cola | mono ; ropa: falda | vestido | pantalon
     De pie: los pies quedan apoyados en el piso (y = 0).
     Acostado: se dibujan las suelas, las palmas y la coronilla, y el
     cuerpo se levanta lo justo para que nada quede bajo el piso.
     ========================================================= */
  function person(parent, o = {}) {
    const isPlayer = /\bplayer\b/.test(o.cls || "");
    const happy = isPlayer || o.mood === "happy";
    const gender = o.gender || (FEMALE_HAIR.includes(o.hairStyle) ? "mujer" : "hombre");
    const female = gender === "mujer";
    const skin = o.skin || "#e0ac69";
    const top = o.top || o.shirt || "#3b82f6";
    const bottom = o.bottom || o.pants || "#1f2937";
    const hair = o.hair || "#2b1b10";
    const outfit = o.outfit || (female ? "falda" : "camisa");
    const hs = o.hairStyle || (female ? "largo" : "corto");
    const SHOE = female ? "#7f1d1d" : "#111827";
    const lying = o.pose === "lying";

    // Acostado: se ignora la altura extra que traía la escena y se usa la correcta
    const root = group(parent, { x: o.x, y: lying ? 0 : (o.y || 0), z: o.z, ry: o.ry, cls: "person " + (o.cls || "") });
    if (!lying) plane(root, { y: 0.6, w: 46, h: 34, rx: 90, bg: "radial-gradient(ellipse, #0000004d 0 45%, transparent 70%)" });
    else plane(root, { y: 0.6, w: 54, h: 120, rx: 90, z: -45, bg: "radial-gradient(ellipse, #00000040 0 45%, transparent 70%)" });
    const pose = el("g3 pose-" + (o.pose || "stand"), root);
    const body = el("g3 body3", pose);

    function leg(lx, h, w, color, front) {
      const top0 = 4 + h;
      const g = group(body, { x: lx, y: top0, cls: "leg " + (lx < 0 ? "legL" : "legR") });
      const pv = el("g3 pivot", g);
      box(pv, { y: -h, w, h, d: w, color, front, skip: "t" });
      box(pv, { y: -top0, z: 2, w: female ? 10 : 12, h: 5, d: 14, color: SHOE, top: shade(SHOE, 1.4),
        bottom: lying ? "repeating-linear-gradient(90deg,#4b5563 0 2px,#374151 2px 4px)" : false });
    }

    if (!female) {
      const jean = outfit === "polo";
      const pc = jean ? (o.bottom || "#1e40af") : bottom;
      const legFront = jean ? `linear-gradient(90deg, ${shade(pc, 0.85)} 0 10%, ${pc} 10% 90%, ${shade(pc, 0.85)} 90%)` : undefined;
      leg(-7, 33, 11, pc, legFront);
      leg(7, 33, 11, pc, legFront);
      box(body, { y: 33, w: 30, h: 5, d: 15, color: "#1c1917", skip: "t" });
    } else if (outfit === "pantalon") {
      leg(-6, 34, 10, bottom);
      leg(6, 34, 10, bottom);
    } else {
      leg(-6, 22, 8, skin);
      leg(6, 22, 8, skin);
      const sc = outfit === "vestido" ? top : bottom;
      box(body, { y: 22, w: 34, h: 9, d: 20, color: sc, bottom: lying });
      box(body, { y: 31, w: 29, h: 8, d: 17, color: sc, skip: "t" });
    }

    let torsoFront;
    if (!female && outfit === "camisa") {
      torsoFront = `linear-gradient(90deg, transparent 47%, ${shade(top, 0.7)} 47% 53%, transparent 53%),` +
        `radial-gradient(circle at 50% 30%, ${shade(top, 0.6)} 0 1.5px, transparent 2px),` +
        `radial-gradient(circle at 50% 55%, ${shade(top, 0.6)} 0 1.5px, transparent 2px),` +
        `linear-gradient(160deg, #f8fafc 0 14%, transparent 14%), linear-gradient(200deg, #f8fafc 0 14%, transparent 14%), ${top}`;
    } else if (!female) {
      torsoFront = `linear-gradient(180deg, ${shade(top, 1.3)} 0 12%, transparent 12%),` +
        `linear-gradient(90deg, transparent 46%, ${shade(top, 0.75)} 46% 54%, transparent 54%) 0 0/100% 35% no-repeat, ${top}`;
    } else {
      torsoFront = `radial-gradient(ellipse 7px 5px at 50% 0%, ${skin} 0 98%, transparent 100%),` +
        `linear-gradient(180deg, transparent 80%, ${shade(top, 0.75)} 80% 88%, transparent 88%), ${top}`;
    }
    const tw = female ? 26 : 30;
    if (o.vest) torsoFront = `linear-gradient(180deg, transparent 0 13%, #f97316 13% 45%, #e5e7eb 45% 55%, #f97316 55%) 0 0/100% 100% no-repeat, ` + torsoFront;
    if (isPlayer && o.badge !== false) {
      const bx = female ? 72 : 74;
      torsoFront = `${Brand.css.badgeImg} ${bx}% 44%/6px 7px no-repeat, linear-gradient(#007173,#007173) ${bx}% 26%/8px 3px no-repeat, linear-gradient(#fff,#fff) ${bx}% 30%/8px 11px no-repeat, ` + torsoFront;
    }
    const sideTorso = o.vest ? "#ea580c" : undefined;
    box(body, { y: 37, w: tw, h: 31, d: female ? 14 : 15, color: o.vest ? "#f97316" : top, front: torsoFront, skip: "t",
      left: sideTorso, right: sideTorso && shade("#ea580c", 0.85) });
    box(body, { y: 66, w: tw, h: 2, d: female ? 14 : 15, color: top, skip: "fblr", top: shade(top, 1.15) });

    /* Brazos: la mano queda unida al final de la manga.
       Acostado: los brazos van pegados al cuerpo y se ve la palma. */
    [-1, 1].forEach(side => {
      const arm = group(body, { x: side * (tw / 2 + (lying ? 4.5 : 5)), y: 66, cls: "arm " + (side < 0 ? "armL" : "armR") });
      const pv = el("g3 pivot", arm);
      if (female) {
        box(pv, { y: -28, w: 8, h: 28, d: 9, color: top, skip: "t",
          front: `linear-gradient(0deg, ${skin} 0 57%, ${top} 57%)`, back: `linear-gradient(0deg, ${shade(skin, 0.72)} 0 57%, ${shade(top, 0.72)} 57%)`,
          left: `linear-gradient(0deg, ${shade(skin, 0.82)} 0 57%, ${shade(top, 0.82)} 57%)`, right: `linear-gradient(0deg, ${shade(skin, 0.68)} 0 57%, ${shade(top, 0.68)} 57%)` });
      } else {
        box(pv, { y: -28, w: 9, h: 28, d: 10, color: top });
      }
      box(pv, { y: -35, w: 8, h: 7, d: 8, color: skin, skip: "t", bottom: lying ? shade(skin, 0.88) : false });
    });

    box(body, { y: 68, w: 24, h: 28, d: 22, color: skin,
      front: `linear-gradient(0deg, transparent 0 86%, ${skin} 86%), ` + (happy ? happyFace(skin, female) : neutralFace(skin, female)), skip: "t" });

    if (!female) {
      if (hs === "rapado") {
        box(body, { y: 93, w: 25, h: 3, d: 23, color: shade(hair, 1.05) });
        box(body, { y: 80, z: -10, w: 25, h: 14, d: 3, color: shade(hair, 1.05), skip: "lrt" });
      } else {
        box(body, { y: 94, w: 26, h: 6, d: 24, color: hair });
        box(body, { y: 78, z: -10, w: 26, h: 18, d: 4, color: hair, skip: "t" });
        box(body, { x: -12, y: 82, w: 3, h: 12, d: 18, color: hair, skip: "fbt" });
        box(body, { x: 12, y: 82, w: 3, h: 12, d: 18, color: hair, skip: "fbt" });
        if (hs === "peinado") box(body, { x: -3, y: 99, z: 4, w: 20, h: 6, d: 16, color: hair });
      }
    } else {
      box(body, { y: 94, w: 27, h: 7, d: 25, color: hair });
      box(body, { x: -4, y: 90, z: 11, w: 18, h: 6, d: 3, color: hair, skip: "blrt" });
      box(body, { x: -12.5, y: 78, w: 3, h: 18, d: 22, color: hair, skip: "fbt" });
      box(body, { x: 12.5, y: 78, w: 3, h: 18, d: 22, color: hair, skip: "fbt" });
      if (hs === "largo") {
        box(body, { y: 46, z: -12, w: 28, h: 50, d: 5, color: hair, skip: "t" });
      } else {
        box(body, { y: 74, z: -11, w: 27, h: 22, d: 4, color: hair, skip: "t" });
        if (hs === "cola") box(body, { y: 58, z: -16, w: 9, h: 32, d: 7, color: hair, skip: "t" });
        else box(body, { y: 100, z: -6, w: 16, h: 12, d: 14, color: hair });
      }
    }

    const acc = o.acc || "ninguno";
    const hatY = (!female || hs === "rapado") ? 96 : 98;
    if (acc === "casco") {
      box(body, { y: hatY, w: 29, h: 10, d: 27, color: "#facc15" });
      box(body, { y: hatY - 1, z: 13, w: 29, h: 3, d: 8, color: "#eab308", skip: "b" });
    } else if (acc === "gorra") {
      box(body, { y: hatY, w: 28, h: 8, d: 26, color: o.accColor || "#dc2626" });
      box(body, { y: hatY, z: 16, w: 22, h: 2, d: 12, color: shade(o.accColor || "#dc2626", 0.8) });
    } else if (acc === "gafas") {
      box(body, { y: 81, z: 11.5, w: 24, h: 6, d: 1, color: "#111827",
        front: "linear-gradient(90deg,#111 0 8%,#60a5fa 8% 44%,#111 44% 56%,#60a5fa 56% 92%,#111 92%)" });
    } else if (acc === "audifonos") {
      box(body, { y: 100, w: 30, h: 3, d: 6, color: "#111827" });
      box(body, { x: -14, y: 78, w: 4, h: 10, d: 10, color: "#111827", skip: "t" });
      box(body, { x: 14, y: 78, w: 4, h: 10, d: 10, color: "#111827", skip: "t" });
    } else if (acc === "aretes") {
      box(body, { x: -14, y: 74, w: 3, h: 5, d: 3, color: "#facc15", skip: "blrt" });
      box(body, { x: 14, y: 74, w: 3, h: 5, d: 3, color: "#facc15", skip: "blrt" });
    }
    return root;
  }

  /* =========================================================
     VISOR (cámara + mundo)
     ========================================================= */
  function Viewer(container, opts = {}) {
    this.container = container;
    container.classList.add("v3");
    this.cam = el("cam3", container);
    this.world = el("w3", this.cam);
    this.yaw = opts.yaw ?? 28;
    this.pitch = opts.pitch ?? -24;
    this.zoom = 1;
    this.cx = 0; this.cz = 0;
    this.baseWidth = opts.baseWidth || 900;
    this.baseHeight = opts.baseHeight || 0;
    this.defaults = { yaw: this.yaw, pitch: this.pitch, zoom: 1 };
    this.sprites = [];
    this.autoRotate = !!opts.autoRotate;
    this._dragMoved = false;
    this._angleKey = "";
    this._lastTf = "";
    this._geo = null;
    this.version = 0;
    this._bindControls();
    this._loop();
    this.update();
  }

  Viewer.prototype.clear = function () { this.world.innerHTML = ""; this.sprites = []; this._angleKey = ""; this._lastTf = ""; };
  Viewer.prototype.setView = function (v) {
    Object.assign(this, v);
    this.defaults = { yaw: this.yaw, pitch: this.pitch, zoom: this.zoom };
    this.update();
  };
  Viewer.prototype.resetView = function () {
    this.yaw = this.defaults.yaw; this.pitch = this.defaults.pitch; this.zoom = this.defaults.zoom;
    this.update();
  };
  Viewer.prototype.rotate = function (dy, dp) {
    this.yaw = (this.yaw + dy) % 360;
    this.pitch = Math.max(-70, Math.min(-8, this.pitch + (dp || 0)));
    this.update();
  };
  Viewer.prototype.zoomBy = function (f) {
    this.zoom = Math.max(0.55, Math.min(2.4, this.zoom * f));
    this.update();
  };
  Viewer.prototype.follow = function (x, z, k) {
    const s = k === undefined ? 1 : k;
    const dx = x - this.cx, dz = z - this.cz;
    if (Math.abs(dx) < 0.05 && Math.abs(dz) < 0.05) {
      if (dx || dz) { this.cx = x; this.cz = z; this.update(); }
      return;
    }
    this.cx += dx * s; this.cz += dz * s;
    this.update();
  };
  Viewer.prototype.axes = function () {
    const r = this.yaw * Math.PI / 180;
    return { fx: Math.sin(r), fz: -Math.cos(r), rx: Math.cos(r), rz: Math.sin(r) };
  };
  Viewer.prototype.wallVisible = function (wall) {
    const r = this.yaw * Math.PI / 180;
    const v = { back: Math.cos(r), front: -Math.cos(r), left: -Math.sin(r), right: Math.sin(r) }[wall];
    return v === undefined ? true : v > 0.05;
  };
  Viewer.prototype.sprite = function (o) {
    const s = el("s3" + (o.cls ? " " + o.cls : ""), this.world);
    s.dataset.x = o.x || 0; s.dataset.y = o.y || 0; s.dataset.z = o.z || 0;
    const inner = el("s3i", s);
    if (o.html !== undefined) inner.innerHTML = o.html;
    if (o.size) inner.style.fontSize = o.size + "px";
    if (o.delay) inner.style.animationDelay = o.delay + "s";
    this.sprites.push(s);
    this._placeSprite(s);
    return s;
  };
  Viewer.prototype._placeSprite = function (s) {
    s.style.transform =
      `translate3d(${s.dataset.x}px,${-s.dataset.y}px,${s.dataset.z}px) rotateY(${-this.yaw}deg) rotateX(${-this.pitch}deg)`;
  };
  Viewer.prototype._measure = function () {
    const c = this.container, W = c.clientWidth, H = c.clientHeight;
    if (this._geo && this._geo.W === W && this._geo.H === H) return this._geo;
    const cs = getComputedStyle(c);
    const po = cs.perspectiveOrigin.split(" ").map(parseFloat);
    this._geo = {
      W, H,
      camX: this.cam.offsetLeft, camY: this.cam.offsetTop,
      ox: isNaN(po[0]) ? W / 2 : po[0], oy: isNaN(po[1]) ? H / 2 : po[1],
      d: parseFloat(cs.perspective) || 1300
    };
    return this._geo;
  };
  Viewer.prototype.update = function () {
    const g = this._measure();
    const fit = this.baseHeight ? Math.min(g.W / this.baseWidth, g.H / this.baseHeight) : g.W / this.baseWidth;
    this.scale = this.zoom * Math.min(1.6, Math.max(0.36, fit || 1));
    const tf = `scale(${this.scale.toFixed(4)}) rotateX(${this.pitch.toFixed(2)}deg) rotateY(${this.yaw.toFixed(2)}deg) translate3d(${(-this.cx).toFixed(1)}px,0px,${(-this.cz).toFixed(1)}px)`;
    if (tf === this._lastTf) return;
    this._lastTf = tf;
    this.world.style.transform = tf;
    const key = this.yaw.toFixed(1) + "|" + this.pitch.toFixed(1);
    if (key !== this._angleKey) { this._angleKey = key; this.sprites.forEach(s => this._placeSprite(s)); }
    this.version++;
    if (this.onUpdate) this.onUpdate();
  };
  Viewer.prototype.projectPoint = function (x, y, z) {
    const g = this._measure();
    const X = x - this.cx, Y = -y, Z = z - this.cz;
    const ay = this.yaw * Math.PI / 180, ap = this.pitch * Math.PI / 180;
    const x1 = X * Math.cos(ay) + Z * Math.sin(ay);
    const z1 = -X * Math.sin(ay) + Z * Math.cos(ay);
    const y2 = Y * Math.cos(ap) - z1 * Math.sin(ap);
    const z2 = Y * Math.sin(ap) + z1 * Math.cos(ap);
    const px = g.camX + this.scale * x1, py = g.camY + this.scale * y2;
    const k = g.d / Math.max(1, g.d - z2);
    return { x: g.ox + (px - g.ox) * k, y: g.oy + (py - g.oy) * k };
  };
  Viewer.prototype.unprojectFloor = function (sx, sy) {
    const g = this._measure(), s = this.scale;
    const ay = this.yaw * Math.PI / 180, ap = this.pitch * Math.PI / 180;
    const c = Math.cos(ap), sp = Math.sin(ap);
    const den = g.d * s * sp - (sy - g.oy) * c;
    if (Math.abs(den) < 1e-6) return null;
    const z1 = g.d * ((g.camY - g.oy) - (sy - g.oy)) / den;
    const k = g.d / (g.d - z1 * c);
    if (!(k > 0)) return null;
    const px = g.ox + (sx - g.ox) / k;
    const x1 = (px - g.camX) / s;
    return { x: this.cx + x1 * Math.cos(ay) - z1 * Math.sin(ay), z: this.cz + x1 * Math.sin(ay) + z1 * Math.cos(ay) };
  };
  Viewer.prototype._loop = function () {
    const tick = () => {
      if (this.autoRotate && !this._dragging && this.container.offsetParent) {
        this.yaw = (this.yaw + 0.35) % 360;
        this.update();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  Viewer.prototype._bindControls = function () {
    const c = this.container;
    let sx = 0, sy = 0;
    c.addEventListener("pointerdown", e => {
      if (e.target.closest("button")) return;
      this._dragging = true; this._dragMoved = false;
      sx = e.clientX; sy = e.clientY;
    });
    window.addEventListener("pointermove", e => {
      if (!this._dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) this._dragMoved = true;
      if (this._dragMoved) { this.rotate(dx * 0.35, -dy * 0.25); sx = e.clientX; sy = e.clientY; }
    });
    window.addEventListener("pointerup", () => { this._dragging = false; });
    c.addEventListener("click", e => {
      if (this._dragMoved) { e.stopPropagation(); e.preventDefault(); this._dragMoved = false; }
    }, true);
    c.addEventListener("wheel", e => { e.preventDefault(); this.zoomBy(e.deltaY > 0 ? 0.92 : 1.08); }, { passive: false });
    window.addEventListener("resize", () => { this._geo = null; this._lastTf = ""; this.update(); });
  };

  return { shade, el, box, plane, group, person, Viewer, MALE_HAIR, FEMALE_HAIR };
})();
