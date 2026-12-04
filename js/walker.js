/* =========================================================
   RECORRIDO EN TERCERA PERSONA
   - Movimiento con choques contra muebles y paredes
   - Zonas de peligro (fuego, agua electrificada, químicos…)
   - Ir caminando solo a un punto o a una pista (busca el camino)
   - Radar (minimapa) que gira con la cámara
   ========================================================= */
const Walker = (function () {
  const R = 14;
  const BX = 320 - R, BZ = 220 - R;
  const CELL = 10, GW = 64, GH = 44;
  let L = null;

  function setup(data, speed) {
    L = {
      cols: data.colliders, haz: data.hazards, root: data.player,
      x: data.start[0], z: data.start[1], ry: data.start[2] || 0, tRy: data.start[2] || 0,
      speed: speed || 170, path: null, onArrive: null, stuckT: 0, walking: false,
      lastTf: "", lastWalk: null, ver: 0, radarBg: null
    };
    L.grid = buildGrid();
    apply();
  }

  function hitRect(x, z, r) {
    for (const c of L.cols) {
      const dx = Math.max(c.x - c.w / 2 - x, 0, x - (c.x + c.w / 2));
      const dz = Math.max(c.z - c.d / 2 - z, 0, z - (c.z + c.d / 2));
      if (dx * dx + dz * dz < r * r) return c;
    }
    return null;
  }
  function hitHaz(x, z, r) {
    for (const h of L.haz) if (Math.hypot(x - h.x, z - h.z) < h.r + r) return h;
    return null;
  }
  function inBounds(x, z, r) { return x >= -320 + r && x <= 320 - r && z >= -220 + r && z <= 220 - r; }
  function free(x, z, r) { const rr = r || R; return inBounds(x, z, rr) && !hitRect(x, z, rr) && !hitHaz(x, z, rr); }
  function hazardAt(x, z) { return L ? hitHaz(x, z, R) : null; }

  function tryMove(dx, dz) {
    let hz = null;
    const nx = Math.max(-BX, Math.min(BX, L.x + dx));
    if (!hitRect(nx, L.z, R)) { const h = hitHaz(nx, L.z, R); if (h) hz = h; else L.x = nx; }
    const nz = Math.max(-BZ, Math.min(BZ, L.z + dz));
    if (!hitRect(L.x, nz, R)) { const h = hitHaz(L.x, nz, R); if (h) hz = hz || h; else L.z = nz; }
    return hz;
  }

  const cx = i => -320 + CELL / 2 + i * CELL;
  const cz = j => -220 + CELL / 2 + j * CELL;
  function buildGrid() {
    const g = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) g[j * GW + i] = free(cx(i), cz(j), R + 2) ? 1 : 0;
    return g;
  }
  function cellOf(x, z) {
    return [Math.max(0, Math.min(GW - 1, Math.floor((x + 320) / CELL))), Math.max(0, Math.min(GH - 1, Math.floor((z + 220) / CELL)))];
  }
  function lineFree(x1, z1, x2, z2) {
    const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 5);
    for (let k = 1; k <= n; k++) { const t = k / n; if (!free(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, R + 1)) return false; }
    return true;
  }
  function findPath(tx, tz, reach) {
    const g = L.grid, prev = new Int32Array(GW * GH).fill(-1);
    const [si, sj] = cellOf(L.x, L.z);
    let start = sj * GW + si;
    if (!g[start]) {
      let best = -1, bd = 1e9;
      for (let k = 0; k < g.length; k++) if (g[k]) {
        const d = Math.hypot(cx(k % GW) - L.x, cz((k / GW) | 0) - L.z);
        if (d < bd) { bd = d; best = k; }
      }
      if (best < 0) return null;
      start = best;
    }
    const q = [start]; prev[start] = start;
    let goal = -1;
    const isGoal = k => Math.hypot(cx(k % GW) - tx, cz((k / GW) | 0) - tz) <= reach;
    for (let h = 0; h < q.length; h++) {
      const k = q[h];
      if (isGoal(k)) { goal = k; break; }
      const i = k % GW, j = (k / GW) | 0;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
        const nk = nj * GW + ni;
        if (prev[nk] !== -1 || !g[nk]) continue;
        if (di && dj && (!g[j * GW + ni] || !g[nj * GW + i])) continue;
        prev[nk] = k; q.push(nk);
      }
    }
    if (goal < 0) return null;
    const pts = [];
    for (let k = goal; k !== start; k = prev[k]) pts.push({ x: cx(k % GW), z: cz((k / GW) | 0) });
    pts.reverse();
    if (reach <= 20 && free(tx, tz, R) && pts.length) pts[pts.length - 1] = { x: tx, z: tz };
    const out = [];
    let ax = L.x, az = L.z, idx = 0;
    while (idx < pts.length) {
      let far = idx;
      for (let t = pts.length - 1; t > idx; t--) if (lineFree(ax, az, pts[t].x, pts[t].z)) { far = t; break; }
      out.push(pts[far]); ax = pts[far].x; az = pts[far].z; idx = far + 1;
    }
    return out;
  }
  function goTo(tx, tz, reach, onArrive) {
    if (Math.hypot(L.x - tx, L.z - tz) <= reach) { onArrive && onArrive(); return true; }
    const p = findPath(tx, tz, reach);
    if (!p) return false;
    L.path = p; L.onArrive = onArrive; L.stuckT = 0; L.target = { x: tx, z: tz, reach };
    return true;
  }
  function cancel() { if (L) { L.path = null; L.onArrive = null; } }

  function update(dt, ix, iz) {
    if (!L) return {};
    let hz = null, moving = false;
    const len = Math.hypot(ix, iz);
    if (len > 0.05) {
      L.path = null; L.onArrive = null;
      const s = Math.min(1, len) * L.speed * dt;
      const bx = L.x, bz = L.z;
      hz = tryMove(ix / len * s, iz / len * s);
      moving = Math.hypot(L.x - bx, L.z - bz) > 0.01;
      L.tRy = Math.atan2(ix, iz) * 180 / Math.PI;
    } else if (L.path && L.path.length) {
      const p = L.path[0];
      const dx = p.x - L.x, dz = p.z - L.z, d = Math.hypot(dx, dz);
      const s = L.speed * dt;
      if (d <= s + 1) { L.x = p.x; L.z = p.z; L.path.shift(); moving = true; }
      else {
        const bx = L.x, bz = L.z;
        tryMove(dx / d * s, dz / d * s);
        const moved = Math.hypot(L.x - bx, L.z - bz);
        moving = moved > 0.01;
        L.stuckT = moved < s * 0.2 ? L.stuckT + dt : 0;
      }
      if (d > 0.5) L.tRy = Math.atan2(dx, dz) * 180 / Math.PI;
      const t = L.target;
      if (t && Math.hypot(L.x - t.x, L.z - t.z) <= t.reach) L.path = [];
      if (!L.path.length) {
        const cb = L.onArrive; L.path = null; L.onArrive = null;
        if (t && Math.hypot(L.x - t.x, L.z - t.z) <= t.reach + 2 && cb) cb();
      } else if (L.stuckT > 0.6) { L.path = null; L.onArrive = null; return { moving: false, stuck: true }; }
    }
    const diff = ((L.tRy - L.ry + 540) % 360) - 180;
    if (Math.abs(diff) > 0.05) L.ry += diff * Math.min(1, dt * 12);
    L.walking = moving;
    apply();
    return { moving, hazard: hz, auto: !!L.path };
  }

  function apply() {
    if (!L || !L.root) return;
    const tf = `translate3d(${L.x.toFixed(1)}px,0px,${L.z.toFixed(1)}px) rotateY(${L.ry.toFixed(1)}deg)`;
    if (tf !== L.lastTf) { L.root.style.transform = tf; L.lastTf = tf; L.ver++; }
    if (L.walking !== L.lastWalk) { L.root.classList.toggle("walking", !!L.walking); L.lastWalk = L.walking; }
  }
  function stop() { if (L) { L.walking = false; L.path = null; apply(); } }

  function radarBackground() {
    const c = document.createElement("canvas");
    c.width = 640; c.height = 440;
    const x = c.getContext("2d");
    x.translate(320, 220);
    x.fillStyle = "#1b4045"; x.fillRect(-320, -220, 640, 440);
    x.strokeStyle = "#7fe3d0"; x.lineWidth = 6; x.strokeRect(-320, -220, 640, 440);
    x.fillStyle = "#4b6b70";
    L.cols.forEach(cc => x.fillRect(cc.x - cc.w / 2, cc.z - cc.d / 2, cc.w, cc.d));
    L.haz.forEach(h => {
      x.fillStyle = "#ef444466"; x.beginPath(); x.arc(h.x, h.z, h.r, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "#ef4444"; x.lineWidth = 3; x.stroke();
    });
    return c;
  }
  function drawRadar(canvas, yaw, clues, activeId) {
    if (!L) return;
    if (!L.radarBg) L.radarBg = radarBackground();
    const ctx = canvas.getContext("2d");
    const S = canvas.width, C = S / 2, K = S / 360;
    ctx.clearRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath(); ctx.arc(C, C, C - 2, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#041314"; ctx.fillRect(0, 0, S, S);
    ctx.translate(C, C);
    ctx.rotate(-yaw * Math.PI / 180);
    ctx.scale(K, K);
    ctx.translate(-L.x, -L.z);
    ctx.drawImage(L.radarBg, -320, -220);
    ctx.restore();
    const r = yaw * Math.PI / 180, cr = Math.cos(-r), sr = Math.sin(-r);
    clues.forEach(c => {
      const dx = c.x - L.x, dz = c.z - L.z;
      let px = (dx * cr - dz * sr) * K, py = (dx * sr + dz * cr) * K;
      const dist = Math.hypot(px, py), lim = C - 12;
      const out = dist > lim;
      if (out) { px = px / dist * lim; py = py / dist * lim; }
      ctx.save(); ctx.translate(C + px, C + py);
      const col = c.done ? "#22c55e" : (c.id === activeId ? "#f97316" : "#facc15");
      if (out && !c.done) {
        ctx.rotate(Math.atan2(py, px));
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, c.done ? 4 : 6, 0, Math.PI * 2); ctx.fill();
        if (!c.done) { ctx.fillStyle = "#111"; ctx.font = "bold 9px Segoe UI, Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", 0, 0.5); }
      }
      ctx.restore();
    });
    ctx.save(); ctx.translate(C, C);
    const a = L.ry * Math.PI / 180, fx = Math.sin(a), fz = Math.cos(a);
    const rx = fx * cr - fz * sr, rz = fx * sr + fz * cr;
    ctx.rotate(Math.atan2(rx, -rz));
    ctx.fillStyle = "#00E28B"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, 7); ctx.lineTo(0, 3); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#00E28B88"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(C, C, C - 2, 0, Math.PI * 2); ctx.stroke();
  }

  return {
    setup, update, goTo, cancel, stop, drawRadar, free, hazardAt,
    get x() { return L ? L.x : 0; }, get z() { return L ? L.z : 0; },
    get version() { return L ? L.ver : 0; },
    get busy() { return !!(L && L.path); }
  };
})();
