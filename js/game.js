/* =========================================================
   LÓGICA DEL JUEGO: niveles, puntos y guardado
   El certificado se entrega al completar los 6 niveles,
   sin importar cuántas respuestas fueron correctas.
   ========================================================= */
const STORAGE_KEY = "emergencias_partida_v9";
const POINTS_PER_STEP = 10;
const DEFAULT_AVATAR = {
  gender: "hombre", skin: "#e0ac69", hair: "#2b1b10", hairStyle: "corto",
  outfit: "camisa", top: "#2563eb", bottom: "#1f2937", acc: "ninguno", vest: true
};
const Game = {
  state: null,
  newGame(name, avatar) {
    this.state = { name, avatar: avatar || Object.assign({}, DEFAULT_AVATAR), level: 0, results: {}, bestStreak: 0, finishedAt: null, code: null };
    this.save();
  },
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const s = raw ? JSON.parse(raw) : null;
      this.state = (s && typeof s.name === "string" && Number.isInteger(s.level) && s.results) ? s : null;
    } catch (e) { this.state = null; }
    return this.state;
  },
  save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch (e) {} },
  reset() { try { localStorage.removeItem(STORAGE_KEY); } catch (e) {} this.state = null; },
  maxFor(s) { return s.clues.length * POINTS_PER_STEP; },
  totalClues() { return SCENARIOS.reduce((a, s) => a + s.clues.length, 0); },
  currentScenario() { return SCENARIOS[this.state.level] || null; },
  finishLevel(points, good, streak) {
    const s = this.currentScenario();
    if (!s) return;
    this.state.results[s.id] = { points, max: this.maxFor(s), good };
    this.state.bestStreak = Math.max(this.state.bestStreak || 0, streak || 0);
    this.state.level++;
    if (this.isComplete() && !this.state.finishedAt) {
      this.state.finishedAt = new Date().toISOString();
      this.state.code = this.makeCode(this.state.name, this.state.finishedAt);
    }
    this.save();
  },
  makeCode(name, iso) {
    let h = 2166136261;
    const str = name + "|" + iso;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    const d = new Date(iso);
    const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    return `EMG-${ymd}-${(h >>> 0).toString(36).toUpperCase().slice(0, 5).padStart(5, "0")}`;
  },
  completedCount() { return SCENARIOS.filter(s => this.state && this.state.results[s.id]).length; },
  isComplete() { return this.completedCount() === SCENARIOS.length; },
  rawPoints() { return this.state ? Object.values(this.state.results).reduce((a, r) => a + r.points, 0) : 0; },
  goodAnswers() { return this.state ? Object.values(this.state.results).reduce((a, r) => a + (r.good || 0), 0) : 0; },
  stars(points, max) { const p = max ? points / max : 0; return p >= 0.9 ? 3 : p >= 0.6 ? 2 : 1; }
};
