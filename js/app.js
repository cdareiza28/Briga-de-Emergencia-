/* =========================================================
   APP: flujo del juego, interfaz y controles
   Inicio → Personaje → Nivel 1 … Nivel 6 → Victoria → Certificado

   Cada nivel:
   recorrer la escena → acercarse a una pista (!) → Investigar
   → situación (5 s) → pregunta (40 s) → explicación → seguir recorriendo

   Controles:
   - Mouse: clic en el piso (caminar), clic en "!" (ir a la pista),
     arrastrar (girar cámara), rueda (acercar/alejar).
   - Teclado: W A S D / flechas, E, Q / R, 1-4, F (FPS).
   - Celular: joystick en pantalla.
   ========================================================= */
(function () {
  const $ = (id) => document.getElementById(id);

  /* Configuración (se puede ajustar aquí) */
  const CFG = Object.assign({
    situation: 5,        // segundos del mensaje de situación
    question: 40,        // segundos para responder
    speed: 170,          // velocidad al caminar
    reach: 85            // distancia para poder investigar una pista
  }, window.E3D_CFG || {});

  Brand.mount();
  document.documentElement.style.setProperty("--sit", CFG.situation + "s");

  /* ---------- Opciones de personalización ---------- */
  const SKINS = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#5c3a1e"];
  const HAIR_COLORS = ["#111111", "#2b1b10", "#7c2d12", "#a16207", "#e5c07b", "#d4d4d8", "#9d174d"];
  const TOPS = ["#2563eb", "#dc2626", "#16a34a", "#7c3aed", "#f59e0b", "#0f172a", "#ec4899", "#0891b2", "#f8fafc"];
  const BOTTOMS = ["#1f2937", "#1e3a8a", "#57534e", "#3f6212", "#78350f", "#9d174d", "#f8fafc"];
  const JEANS = ["#1e40af", "#1e3a8a", "#334155", "#60a5fa"];
  const isF = a => a.gender === "mujer";

  const AVATAR_OPTIONS = [
    { key: "gender", label: () => "Personaje", cls: "gender", values: () => [["hombre", "👨 Hombre"], ["mujer", "👩 Mujer"]] },
    { key: "skin", label: () => "Tono de piel", color: true, values: () => SKINS },
    { key: "hairStyle", label: () => "Peinado",
      values: a => isF(a) ? [["largo", "Largo"], ["cola", "Cola de caballo"], ["mono", "Moño"]]
                         : [["corto", "Corto"], ["peinado", "Con copete"], ["rapado", "Rapado"]] },
    { key: "hair", label: () => "Color de cabello", color: true, values: () => HAIR_COLORS },
    { key: "outfit", label: () => "Ropa",
      values: a => isF(a) ? [["falda", "Blusa y falda"], ["vestido", "Vestido"], ["pantalon", "Blusa y pantalón"]]
                         : [["camisa", "Camisa y pantalón"], ["polo", "Polo y jean"]] },
    { key: "top", color: true, values: () => TOPS,
      label: a => isF(a) ? (a.outfit === "vestido" ? "Color del vestido" : "Color de la blusa") : (a.outfit === "polo" ? "Color del polo" : "Color de la camisa") },
    { key: "bottom", color: true, show: a => !(isF(a) && a.outfit === "vestido"),
      values: a => (!isF(a) && a.outfit === "polo") ? JEANS : BOTTOMS,
      label: a => isF(a) && a.outfit === "falda" ? "Color de la falda" : (!isF(a) && a.outfit === "polo" ? "Color del jean" : "Color del pantalón") },
    { key: "acc", label: () => "Accesorio",
      values: a => [["ninguno", "Ninguno"], ["casco", "⛑️ Casco"], ["gorra", "🧢 Gorra"], ["gafas", "🕶️ Gafas"], ["audifonos", "🎧 Audífonos"]]
        .concat(isF(a) ? [["aretes", "✨ Aretes"]] : []) },
    { key: "vest", label: () => "Chaleco reflectivo", values: () => [[true, "Sí"], [false, "No"]] }
  ];
  const valueOf = (opt, v) => opt.color ? v : v[0];
  function normalizeAvatar(a) {
    AVATAR_OPTIONS.forEach(opt => {
      const vals = opt.values(a).map(v => valueOf(opt, v));
      if (!vals.includes(a[opt.key])) a[opt.key] = vals[0];
    });
    return a;
  }
  let avatar = normalizeAvatar(Object.assign({}, DEFAULT_AVATAR));

  /* ---------- Visores ---------- */
  const homeViewer = new E3D.Viewer($("homeViewer"), { autoRotate: true, pitch: -14, baseWidth: 500 });
  const avatarViewer = new E3D.Viewer($("avatarViewer"), { autoRotate: true, pitch: -12, baseWidth: 500 });
  const winViewer = new E3D.Viewer($("winViewer"), { autoRotate: true, pitch: -10, baseWidth: 300 });
  const gameViewer = new E3D.Viewer($("gameViewer"), { baseWidth: 900, baseHeight: 560 });
  homeViewer.setView({ zoom: 2.2 });
  avatarViewer.setView({ zoom: 2.4 });
  winViewer.setView({ zoom: 2.0 });

  function buildHomeScene() {
    Worlds.preview(homeViewer, avatar);
    homeViewer.sprite({ x: -75, y: 0, z: -30, cls: "hz", html: '<span class="fire">🔥</span>', size: 40 });
    homeViewer.sprite({ x: 75, y: 0, z: -20, html: "🧯", size: 36 });
    homeViewer.sprite({ x: 0, y: 135, z: -40, html: "🚨", size: 30 });
  }

  /* ---------- Estado del nivel ---------- */
  let sc = null, phase = "intro", levelPoints = 0, levelGood = 0, streak = 0, danger = 1;
  let answered = new Set(), activeClue = null, markerEls = {}, spots = {}, nearClue = null;
  let qTimer = null, timeLeft = 0, sitTimeout = null, sitInterval = null;
  let dest = null;

  function clearTimers() {
    if (qTimer) clearInterval(qTimer);
    if (sitInterval) clearInterval(sitInterval);
    if (sitTimeout) clearTimeout(sitTimeout);
    qTimer = sitInterval = sitTimeout = null;
  }

  function showScreen(name) {
    if (name !== "game") { clearTimers(); Walker.stop(); }
    document.body.classList.toggle("in-game", name === "game");
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    $("screen-" + name).classList.add("active");
    window.scrollTo({ top: 0 });
    if (name !== "game") gameViewer.clear();   // libera memoria al salir de un nivel
    requestAnimationFrame(() => [homeViewer, avatarViewer, winViewer, gameViewer].forEach(v => { v._geo = null; v._lastTf = ""; v.update(); }));
  }

  function updateHud() {
    $("hudName").textContent = Game.state ? "👤 " + Game.state.name : "";
    if (!Game.state) return;
    const lvl = Math.min(Game.state.level + 1, SCENARIOS.length);
    $("hudLevel").textContent = `Nivel ${lvl}/${SCENARIOS.length}`;
    $("hudTitle").textContent = sc ? sc.icon + " " + sc.title : "";
    $("hudScore").textContent = Game.rawPoints() + levelPoints;
    $("hudStreak").textContent = streak;
    const frac = sc && phase !== "done" ? answered.size / sc.clues.length : 0;
    $("progressBar").style.width = (Math.min(1, (Math.min(Game.state.level, SCENARIOS.length) + frac) / SCENARIOS.length) * 100) + "%";
  }

  /* ---------- Personalización ---------- */
  function renderAvatarOptions() {
    const box = $("avatarOptions");
    box.innerHTML = "";
    AVATAR_OPTIONS.forEach(opt => {
      if (opt.show && !opt.show(avatar)) return;
      const g = document.createElement("div");
      g.className = "opt-group";
      const h = document.createElement("h4");
      h.textContent = opt.label(avatar);
      const chips = document.createElement("div");
      chips.className = "chips";
      opt.values(avatar).forEach(val => {
        const value = valueOf(opt, val);
        const b = document.createElement("button");
        b.type = "button";
        const sel = avatar[opt.key] === value;
        b.className = "chip" + (opt.color ? " swatch" : "") + (opt.cls ? " " + opt.cls : "") + (sel ? " selected" : "");
        b.setAttribute("aria-pressed", sel ? "true" : "false");
        if (opt.color) { b.style.background = value; b.setAttribute("aria-label", opt.label(avatar) + " " + value); }
        else b.textContent = val[1];
        b.addEventListener("click", () => {
          avatar[opt.key] = value;
          if (opt.key === "gender") {
            avatar.hairStyle = isF(avatar) ? "largo" : "corto";
            avatar.outfit = isF(avatar) ? "falda" : "camisa";
          }
          if (opt.key === "outfit" && !isF(avatar)) avatar.bottom = value === "polo" ? JEANS[0] : BOTTOMS[0];
          normalizeAvatar(avatar);
          Sound.click();
          renderAvatarOptions();
          Worlds.preview(avatarViewer, avatar);
        });
        chips.appendChild(b);
      });
      g.append(h, chips);
      box.appendChild(g);
    });
  }
  function randomAvatar() {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    avatar.gender = pick(["hombre", "mujer"]);
    AVATAR_OPTIONS.forEach(opt => { if (opt.key !== "gender") avatar[opt.key] = valueOf(opt, pick(opt.values(avatar))); });
    normalizeAvatar(avatar);
    renderAvatarOptions();
    Worlds.preview(avatarViewer, avatar);
  }

  /* ---------- Niveles ---------- */
  function setDanger(v) {
    danger = Math.max(0.3, Math.min(1.9, v));
    $("gameViewer").style.setProperty("--danger", danger);
  }
  function setPhase(p) {
    phase = p;
    $("stageWrap").classList.toggle("locked", p !== "explore");
    $("pExplore").hidden = !(p === "explore" || p === "intro" || p === "done");
    $("pSituation").hidden = p !== "situation";
    $("pQuestion").hidden = !(p === "question" || p === "feedback");
    if (p !== "feedback") $("btnNext").hidden = true;
    if (p !== "explore") { Walker.stop(); setNear(null); hideDest(); }
    radarDirty = true;
  }
  function spotOf(m) {
    if (m[3] === "back") return { x: m[0], z: -205 };
    if (m[3] === "right") return { x: 305, z: m[2] };
    if (m[3] === "left") return { x: -305, z: m[2] };
    return { x: m[0], z: m[2] };
  }
  function placeMarkers() {
    for (const id in markerEls) {
      const m = markerEls[id];
      const p = gameViewer.projectPoint(m._pos[0], m._pos[1], m._pos[2]);
      m.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) translate(-50%,-100%)`;
      const hide = !!m._wall && !gameViewer.wallVisible(m._wall);
      if (hide !== m._hidden) { m.classList.toggle("behind", hide); m._hidden = hide; }
    }
    if (dest) {
      const p = gameViewer.projectPoint(dest.x, 0, dest.z);
      $("clickDot").style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`;
    }
  }
  gameViewer.onUpdate = placeMarkers;

  /* ---------- Caminar con clic en el piso ---------- */
  function showDest(x, z, bad) {
    dest = { x, z };
    const d = $("clickDot");
    d.classList.toggle("bad", !!bad);
    d.hidden = false;
    placeMarkers();
  }
  function hideDest() { dest = null; $("clickDot").hidden = true; }

  $("gameViewer").addEventListener("click", e => {
    if (phase !== "explore" || !sc) return;
    const r = $("gameViewer").getBoundingClientRect();
    const p = gameViewer.unprojectFloor(e.clientX - r.left, e.clientY - r.top);
    if (!p) return;
    const x = Math.max(-305, Math.min(305, p.x)), z = Math.max(-205, Math.min(205, p.z));
    const hz = Walker.hazardAt(x, z);
    if (hz) { showDest(x, z, true); toast(hz.msg); flash("flash-bad"); setTimeout(hideDest, 700); return; }
    const ok = Walker.goTo(x, z, 12, () => { hideDest(); });
    if (ok) { showDest(x, z, false); Sound.click(); }
    else { showDest(x, z, true); toast("No se puede llegar ahí. Prueba otro punto.", "info"); setTimeout(hideDest, 700); }
  });

  function startLevel() {
    clearTimers();
    sc = Game.currentScenario();
    if (!sc) { showResults(); return; }
    levelPoints = 0; levelGood = 0; answered = new Set(); activeClue = null; markerEls = {}; spots = {}; nearClue = null; dest = null;

    showScreen("game");
    const data = Worlds.build(gameViewer, sc.id, Game.state.avatar);
    Walker.setup(data, CFG.speed);
    gameViewer.cx = data.start[0]; gameViewer.cz = data.start[1];
    gameViewer._geo = null;
    gameViewer.setView(Object.assign({ zoom: 1.35 }, sc.view));
    setDanger(1);
    $("gameViewer").classList.toggle("shake", sc.fx === "shake");
    $("fxOverlay").className = "fx-overlay " + (sc.fx === "shake" || sc.fx === "none" ? "" : sc.fx);

    $("markerLayer").querySelectorAll(".marker").forEach(m => m.remove());
    $("clickDot").hidden = true;
    sc.clues.forEach(c => {
      const pos = data.markers[c.id];
      if (!pos) { console.warn("Falta la posición de la pista:", c.id); return; }
      const sp = spotOf(pos);
      sp.reach = CFG.reach;
      data.hazards.forEach(h => { if (Math.hypot(sp.x - h.x, sp.z - h.z) < h.r) sp.reach = Math.max(sp.reach, h.r + 40); });
      spots[c.id] = sp;
      const m = document.createElement("div");
      m.className = "marker";
      m._pos = pos; m._wall = pos[3] || null; m._hidden = false;
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "marker-btn"; btn.textContent = "!";
      btn.setAttribute("aria-label", "Pista: " + c.label);
      btn.title = "Clic: ir a la pista «" + c.label + "»";
      btn.addEventListener("click", () => onMarkerClick(c));
      const stem = document.createElement("div");
      stem.className = "marker-stem";
      m.append(btn, stem);
      $("markerLayer").appendChild(m);
      markerEls[c.id] = m;
    });
    gameViewer._lastTf = "";
    gameViewer.update();

    renderTracker();
    updateExploreText();
    $("levelDone").hidden = true;
    $("introLevel").textContent = `Nivel ${Game.state.level + 1} de ${SCENARIOS.length}`;
    $("introIcon").textContent = sc.icon;
    $("introTitle").textContent = sc.title;
    $("introText").textContent = sc.intro;
    $("levelIntro").hidden = false;
    setPhase("intro");
    updateHud();
  }

  function updateExploreText() {
    const pending = sc.clues.length - answered.size;
    $("exploreHint").textContent = pending > 0 ? `Te faltan ${pending} de ${sc.clues.length} pistas por investigar.` : "";
  }
  function renderTracker() {
    const t = $("clueTracker");
    t.innerHTML = "";
    sc.clues.forEach((c, i) => {
      const d = document.createElement("span");
      const isDone = answered.has(c.id), isActive = activeClue && activeClue.id === c.id;
      d.className = "ct" + (isDone ? " found" : isActive ? " active" : "");
      d.textContent = isDone ? "✔ " + c.label : isActive ? "▶ " + c.label : `Pista ${i + 1}`;
      t.appendChild(d);
    });
  }

  /* ---------- Avisos ---------- */
  let toastTimer = null, lastToast = "", lastToastAt = 0;
  function toast(msg, kind) {
    const now = performance.now();
    if (msg === lastToast && now - lastToastAt < 2500) return;
    lastToast = msg; lastToastAt = now;
    const t = $("toast");
    t.textContent = msg;
    t.className = "toast" + (kind ? " " + kind : "");
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
    if (kind !== "info") Sound.warn();
  }

  /* ---------- Interacción con las pistas ---------- */
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  function setNear(c) {
    if (nearClue === c) return;
    if (nearClue && markerEls[nearClue.id]) markerEls[nearClue.id].classList.remove("near");
    nearClue = c;
    const b = $("interactBtn");
    if (c) {
      markerEls[c.id] && markerEls[c.id].classList.add("near");
      b.innerHTML = "";
      const k = document.createElement("kbd"); k.textContent = isTouch ? "👆" : "E";
      b.append(k, document.createTextNode(" Investigar: " + c.label));
      b.title = "Clic o tecla E para investigar";
      b.hidden = false;
      Sound.near();
    } else b.hidden = true;
  }
  function findNear() {
    let best = null, bd = 1e9;
    for (const c of sc.clues) {
      const s = spots[c.id];
      if (answered.has(c.id) || !s) continue;
      const d = Math.hypot(Walker.x - s.x, Walker.z - s.z);
      if (d <= s.reach && d < bd) { bd = d; best = c; }
    }
    return best;
  }
  function onMarkerClick(c) {
    if (phase !== "explore" || answered.has(c.id)) return;
    const s = spots[c.id];
    hideDest();
    if (Math.hypot(Walker.x - s.x, Walker.z - s.z) <= s.reach) { selectClue(c); return; }
    const ok = Walker.goTo(s.x, s.z, s.reach - 8, () => { if (phase === "explore") selectClue(c); });
    if (ok) toast("🚶 Caminando hacia: " + c.label, "info");
    else toast("No hay un camino libre hasta esa pista. Intenta caminar tú.", "info");
  }

  function selectClue(c) {
    if (phase !== "explore" || answered.has(c.id)) return;
    activeClue = c;
    Sound.clue();
    markerEls[c.id].classList.add("active");
    setPhase("situation");
    renderTracker();
    $("sitLabel").textContent = "🔍 " + c.label;
    $("sitText").textContent = c.situation;
    const bar = $("sitBar");
    bar.classList.remove("run"); void bar.offsetWidth; bar.classList.add("run");
    let left = Math.ceil(CFG.situation);
    $("sitCount").textContent = left;
    sitInterval = setInterval(() => {
      left--;
      $("sitCount").textContent = Math.max(0, left);
      if (left <= 0) { clearInterval(sitInterval); sitInterval = null; }
    }, 1000);
    sitTimeout = setTimeout(() => { sitTimeout = null; showQuestion(c); }, CFG.situation * 1000);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const levelOf = p => p >= POINTS_PER_STEP ? "good" : p > 0 ? "partial" : "bad";
  function showQuestion(c) {
    if (!sc || activeClue !== c) return;
    setPhase("question");
    $("stepLabel").textContent = `Decisión ${answered.size + 1} de ${sc.clues.length}`;
    $("questionContext").textContent = c.situation;
    $("questionText").textContent = c.q;
    $("feedback").hidden = true;
    const box = $("options");
    box.innerHTML = "";
    shuffle(c.options).forEach((o, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "option"; b._opt = o;
      const k = document.createElement("span"); k.className = "key"; k.textContent = i + 1;
      const t = document.createElement("span"); t.textContent = o.t;
      b.append(k, t);
      b.addEventListener("click", () => choose(o, b));
      box.appendChild(b);
    });
    $("panelBody").scrollTop = 0;
    startTimer();
    updateHud();
  }
  function startTimer() {
    if (qTimer) clearInterval(qTimer);
    timeLeft = CFG.question;
    paintTimer();
    qTimer = setInterval(() => {
      timeLeft--;
      paintTimer();
      if (timeLeft <= 10 && timeLeft > 0) Sound.tick();
      if (timeLeft <= 0) { clearInterval(qTimer); qTimer = null; choose(null, null); }
    }, 1000);
  }
  function paintTimer() {
    const t = Math.max(0, timeLeft);
    $("timerText").textContent = t;
    $("timeBar").style.transform = `scaleX(${(t / CFG.question).toFixed(3)})`;
    $("timerBox").classList.toggle("low", t <= 10);
  }
  function flash(kind) {
    const o = $("fxOverlay");
    o.classList.remove("flash-good", "flash-bad");
    void o.offsetWidth;
    o.classList.add(kind);
    setTimeout(() => o.classList.remove(kind), 800);
  }

  function choose(o, btnChosen) {
    if (phase !== "question" || !activeClue) return;
    if (qTimer) { clearInterval(qTimer); qTimer = null; }
    setPhase("feedback");
    const c = activeClue;
    const points = o ? o.points : 0;
    const level = levelOf(points);
    levelPoints += points;
    if (level === "good") levelGood++;
    streak = level === "good" ? streak + 1 : 0;
    if (Game.state) Game.state.bestStreak = Math.max(Game.state.bestStreak || 0, streak);
    answered.add(c.id);

    $("options").querySelectorAll(".option").forEach(b => {
      b.disabled = true;
      const isBest = b._opt.points >= POINTS_PER_STEP;
      if (b === btnChosen) {
        b.classList.add(level);
        b.querySelector(".key").textContent = level === "good" ? "✓" : level === "partial" ? "!" : "✗";
        const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = "Tu respuesta";
        b.lastChild.prepend(tag);
      } else if (isBest) {
        b.classList.add("good");
        b.querySelector(".key").textContent = "✓";
        const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = "Lo recomendado";
        b.lastChild.prepend(tag);
      } else b.hidden = true;
    });

    if (level === "good") { setDanger(danger - 0.25); flash("flash-good"); Sound.good(); }
    else if (level === "partial") { setDanger(danger + 0.1); Sound.partial(); }
    else { setDanger(danger + 0.3); flash("flash-bad"); Sound.bad(); }

    const m = markerEls[c.id];
    if (m) {
      m.classList.remove("active", "near"); m.classList.add("found");
      const mb = m.querySelector(".marker-btn"); mb.textContent = "✔"; mb.disabled = true;
    }

    const titles = { good: "✅ Decisión adecuada", partial: "⚠️ Decisión incompleta", bad: "❌ Decisión peligrosa" };
    const fb = $("feedback");
    fb.className = "feedback " + level;
    fb.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = o ? `${titles[level]} (+${points} pts)` : "⏰ ¡Se acabó el tiempo!";
    const p = document.createElement("p");
    p.textContent = o ? o.fb : "En una emergencia, dudar también tiene consecuencias. Mira lo recomendado.";
    const tip = document.createElement("p");
    tip.className = "tip"; tip.textContent = "💡 " + c.tip;
    fb.append(strong, p, tip);
    fb.hidden = false;

    const last = answered.size === sc.clues.length;
    $("btnNext").textContent = last ? "Terminar nivel ✔" : "Seguir recorriendo 🚶";
    $("btnNext").hidden = false;
    $("btnNext").focus({ preventScroll: true });
    activeClue = null;
    renderTracker();
    updateExploreText();
    updateHud();
    radarDirty = true;
  }
  function nextStep() {
    if (phase !== "feedback") return;
    if (answered.size < sc.clues.length) { setPhase("explore"); return; }
    finishLevel();
  }
  function finishLevel() {
    const max = Game.maxFor(sc), gained = levelPoints, stars = Game.stars(gained, max);
    Game.finishLevel(gained, levelGood, streak);
    levelPoints = 0;
    setPhase("done");
    $("doneIcon").textContent = sc.icon;
    $("doneBadge").textContent = "Insignia: " + sc.badge;
    $("doneStars").innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? "" : "off"}">⭐</span>`).join("");
    $("doneText").textContent = `Completaste «${sc.title}» con ${gained} de ${max} puntos.`;
    $("btnNextLevel").textContent = Game.isComplete() ? "Ver mi premio 🏆" : "Siguiente nivel ▶";
    $("levelDone").hidden = false;
    $("fxOverlay").className = "fx-overlay";
    $("gameViewer").classList.remove("shake");
    setDanger(0.3);
    Sound.win();
    confetti(1500, 70);
    updateHud();
  }

  /* ---------- Teclado y joystick ---------- */
  const keys = new Set();
  const joy = { x: 0, y: 0, id: null };
  const KEYMAP = { w: "up", arrowup: "up", s: "down", arrowdown: "down", a: "left", arrowleft: "left", d: "right", arrowright: "right" };
  function gameActive() { return $("screen-game").classList.contains("active"); }

  document.addEventListener("keydown", e => {
    if (!gameActive() || e.target.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    if (KEYMAP[k]) { keys.add(KEYMAP[k]); e.preventDefault(); hideDest(); }
    if (phase === "explore" && (k === "e" || k === " ") && nearClue) { e.preventDefault(); selectClue(nearClue); }
    if (k === "q") gameViewer.rotate(-15);
    if (k === "r") gameViewer.rotate(15);
    if (k === "f") toggleFps();
    if (phase === "question" && /^[1-4]$/.test(e.key)) {
      const b = $("options").querySelectorAll(".option")[Number(e.key) - 1];
      if (b) b.click();
    }
  });
  document.addEventListener("keyup", e => { const k = KEYMAP[e.key.toLowerCase()]; if (k) keys.delete(k); });
  window.addEventListener("blur", () => keys.clear());

  const pad = $("joystick"), knob = $("joyKnob");
  function joyMove(e) {
    const r = pad.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 10, d = Math.hypot(dx, dy);
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    joy.x = dx / max; joy.y = dy / max;
  }
  pad.addEventListener("pointerdown", e => { joy.id = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (err) {} joyMove(e); hideDest(); e.preventDefault(); });
  pad.addEventListener("pointermove", e => { if (e.pointerId === joy.id) joyMove(e); });
  const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ""; };
  pad.addEventListener("pointerup", joyEnd);
  pad.addEventListener("pointercancel", joyEnd);

  $("interactBtn").addEventListener("click", () => { if (nearClue && phase === "explore") selectClue(nearClue); });

  /* ---------- Contador de FPS (tecla F) ---------- */
  let fpsEl = null, fpsFrames = 0, fpsT = 0;
  function toggleFps() {
    if (fpsEl) { fpsEl.remove(); fpsEl = null; return; }
    fpsEl = document.createElement("div");
    fpsEl.className = "fps"; fpsEl.textContent = "… FPS";
    $("stageWrap").appendChild(fpsEl);
  }

  /* ---------- Bucle principal ---------- */
  let lastT = performance.now(), stepT = 0, radarT = 0, radarDirty = true, radarKey = "", nearT = 0;
  function loop(t) {
    const dt = Math.min(0.1, (t - lastT) / 1000);
    lastT = t;
    if (fpsEl) {
      fpsFrames++; fpsT += dt;
      if (fpsT >= 0.5) { fpsEl.textContent = Math.round(fpsFrames / fpsT) + " FPS"; fpsFrames = 0; fpsT = 0; }
    }
    if (sc && gameActive()) {
      if (phase === "explore") {
        let f = 0, r = 0;
        if (keys.has("up")) f += 1;
        if (keys.has("down")) f -= 1;
        if (keys.has("right")) r += 1;
        if (keys.has("left")) r -= 1;
        if (joy.id !== null) { f -= joy.y; r += joy.x; }
        const a = gameViewer.axes();
        const res = Walker.update(dt, a.fx * f + a.rx * r, a.fz * f + a.rz * r);
        if (res.hazard) { toast(res.hazard.msg); flash("flash-bad"); }
        if (res.stuck) { toast("Hay un obstáculo en el camino. Rodéalo caminando.", "info"); hideDest(); }
        if (dest && !Walker.busy) hideDest();
        if (res.moving) { stepT += dt; if (stepT > 0.3) { stepT = 0; Sound.step(); } }
        nearT += dt;
        if (nearT > 0.1) { nearT = 0; setNear(findNear()); }
      }
      gameViewer.follow(Walker.x, Walker.z, Math.min(1, dt * 6));
      radarT += dt;
      const key = Walker.version + "|" + gameViewer.yaw.toFixed(0);
      if ((key !== radarKey || radarDirty) && radarT >= 1 / 20) {
        radarT = 0; radarKey = key; radarDirty = false;
        Walker.drawRadar($("radar"), gameViewer.yaw,
          sc.clues.filter(c => spots[c.id]).map(c => ({ id: c.id, x: spots[c.id].x, z: spots[c.id].z, done: answered.has(c.id) })),
          activeClue && activeClue.id);
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- Confeti ---------- */
  let confettiRun = 0;
  function confetti(duration, amount) {
    const cv = $("confetti"), ctx = cv.getContext("2d");
    cv.width = innerWidth; cv.height = innerHeight;
    const colors = ["#00E28B", "#007173", "#e8c463", "#f97316", "#ffffff", "#3b82f6", "#ec4899"];
    const parts = Array.from({ length: amount }, () => ({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 10,
      vx: -2 + Math.random() * 4, vy: 2 + Math.random() * 4,
      r: Math.random() * 6, vr: -0.2 + Math.random() * 0.4,
      c: colors[Math.floor(Math.random() * colors.length)]
    }));
    const id = ++confettiRun, end = performance.now() + duration;
    (function frame(t) {
      if (id !== confettiRun) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      let alive = false;
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vy += 0.03;
        if (p.y < cv.height + 20) alive = true;
        if (t < end && p.y > cv.height + 20) { p.y = -20; p.x = Math.random() * cv.width; p.vy = 2 + Math.random() * 3; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (alive) requestAnimationFrame(frame); else ctx.clearRect(0, 0, cv.width, cv.height);
    })(performance.now());
  }

  /* ---------- Victoria ---------- */
  function showResults() {
    clearTimers();
    sc = null;
    const st = Game.state;
    $("winName").textContent = st.name.split(" ")[0];
    $("statDecisions").textContent = Game.totalClues();
    $("statGood").textContent = Game.goodAnswers();
    $("statStreak").textContent = st.bestStreak || 0;
    const list = $("badgeList");
    list.innerHTML = "";
    SCENARIOS.forEach(s => {
      const r = st.results[s.id];
      const d = document.createElement("div");
      d.className = "badge";
      const medal = document.createElement("div"); medal.className = "medal"; medal.textContent = s.icon;
      const b = document.createElement("b"); b.textContent = s.badge;
      const sp = document.createElement("span");
      sp.textContent = "⭐".repeat(r ? Game.stars(r.points, r.max) : 1);
      d.append(medal, b, sp);
      list.appendChild(d);
    });
    $("certUnlock").classList.remove("show");
    showScreen("results");
    Worlds.preview(winViewer, Object.assign({}, st.avatar), "celebrate");
    winViewer.update();
    Sound.fanfare();
    confetti(4000, 140);
    [...list.children].forEach((el, i) => setTimeout(() => { el.classList.add("show"); Sound.badge(); }, 600 + i * 350));
    setTimeout(() => { $("certUnlock").classList.add("show"); Sound.unlock(); }, 600 + SCENARIOS.length * 350 + 300);
  }

  /* ---------- Eventos ---------- */
  $("formStart").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("playerName").value.trim().replace(/\s+/g, " ");
    if (name.length < 3) { $("nameError").textContent = "Escribe tu nombre completo (mínimo 3 caracteres)."; $("playerName").focus(); return; }
    $("nameError").textContent = "";
    $("playerName").dataset.name = name;
    Sound.click();
    renderAvatarOptions();
    showScreen("avatar");
    Worlds.preview(avatarViewer, avatar);
  });
  $("btnRandom").addEventListener("click", randomAvatar);
  $("btnPlay").addEventListener("click", () => {
    const name = $("playerName").dataset.name;
    if (!name) { showScreen("home"); return; }
    Game.newGame(name, Object.assign({}, avatar));
    streak = 0;
    startLevel();
  });
  $("btnContinue").addEventListener("click", () => {
    avatar = normalizeAvatar(Object.assign({}, DEFAULT_AVATAR, Game.state.avatar));
    if (Game.isComplete()) showResults(); else startLevel();
  });
  $("btnStartLevel").addEventListener("click", () => {
    $("levelIntro").hidden = true;
    setPhase("explore");
    document.activeElement && document.activeElement.blur();
    if (sc && sc.id === "incendio") Sound.alarm(); else Sound.click();
  });
  $("btnNext").addEventListener("click", () => { nextStep(); document.activeElement && document.activeElement.blur(); });
  $("btnNextLevel").addEventListener("click", () => { if (Game.isComplete()) showResults(); else startLevel(); });
  $("btnPlayAgain").addEventListener("click", () => { Game.newGame(Game.state.name, Game.state.avatar); streak = 0; startLevel(); });

  $("btnCertificate").addEventListener("click", () => {
    const st = Game.state;
    if (!st.code) { st.finishedAt = st.finishedAt || new Date().toISOString(); st.code = Game.makeCode(st.name, st.finishedAt); Game.save(); }
    Certificate.draw($("certCanvas"), { name: st.name, dateISO: st.finishedAt, code: st.code });
    showScreen("certificate");
    Sound.fanfare();
    confetti(2500, 90);
  });
  $("btnDownload").addEventListener("click", () => Certificate.download($("certCanvas"), Game.state.name));
  $("btnPrint").addEventListener("click", () => Certificate.print($("certCanvas")));
  $("btnBackResults").addEventListener("click", showResults);

  $("btnMute").addEventListener("click", () => { $("btnMute").textContent = Sound.toggle() ? "🔇" : "🔊"; });
  $("btnMute").textContent = Sound.isMuted() ? "🔇" : "🔊";

  document.querySelectorAll("[data-cam]").forEach(b => b.addEventListener("click", () => {
    const a = b.dataset.cam;
    if (a === "left") gameViewer.rotate(-25);
    else if (a === "right") gameViewer.rotate(25);
    else if (a === "in") gameViewer.zoomBy(1.15);
    else if (a === "out") gameViewer.zoomBy(0.87);
    else gameViewer.resetView();
    b.blur();
  }));

  /* ---------- Arranque ---------- */
  if (Game.load()) {
    avatar = normalizeAvatar(Object.assign({}, DEFAULT_AVATAR, Game.state.avatar));
    const b = $("btnContinue");
    b.hidden = false;
    b.textContent = Game.isComplete() ? `Ver el premio de ${Game.state.name}` : `Continuar como ${Game.state.name} (Nivel ${Game.state.level + 1})`;
  }
  buildHomeScene();
  updateHud();
})();
