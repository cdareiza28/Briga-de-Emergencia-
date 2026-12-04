/* =========================================================
   SONIDOS generados con Web Audio (no necesita archivos)
   ========================================================= */
const Sound = (function () {
  let ctx = null, muted = false;
  try { muted = localStorage.getItem("emergencias_mute") === "1"; } catch (e) {}
  function ac() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, vol) {
    const a = ac(); if (!a || muted) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, a.currentTime + start);
    g.gain.setValueAtTime(0.0001, a.currentTime + start);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, a.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
    o.connect(g); g.connect(a.destination);
    o.start(a.currentTime + start); o.stop(a.currentTime + start + dur + 0.05);
  }
  return {
    click() { tone(660, 0, 0.08, "triangle", 0.08); },
    clue() { tone(880, 0, 0.1); tone(1320, 0.08, 0.15); },
    near() { tone(1046, 0, 0.08, "sine", 0.05); },
    step() { tone(150 + Math.random() * 30, 0, 0.05, "triangle", 0.025); },
    warn() { tone(330, 0, 0.12, "square", 0.06); tone(262, 0.12, 0.18, "square", 0.06); },
    good() { tone(523, 0, 0.12, "triangle"); tone(659, 0.1, 0.12, "triangle"); tone(784, 0.2, 0.25, "triangle"); },
    partial() { tone(440, 0, 0.15, "triangle"); tone(440, 0.18, 0.2, "triangle"); },
    bad() { tone(180, 0, 0.35, "sawtooth", 0.1); tone(140, 0.2, 0.4, "sawtooth", 0.1); },
    alarm() { for (let i = 0; i < 4; i++) { tone(750, i * 0.5, 0.25, "square", 0.05); tone(950, i * 0.5 + 0.25, 0.25, "square", 0.05); } },
    tick() { tone(1000, 0, 0.04, "square", 0.04); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, "triangle", 0.12)); },
    badge() { tone(988, 0, 0.12, "triangle", 0.1); tone(1319, 0.1, 0.25, "triangle", 0.1); },
    fanfare() {
      const n = [[523, 0, .18], [523, .2, .18], [523, .4, .18], [698, .6, .6], [784, 1.25, .25], [698, 1.5, .25], [784, 1.75, .25], [1047, 2.0, 1.1]];
      n.forEach(([f, s, d]) => { tone(f, s, d, "triangle", 0.14); tone(f / 2, s, d, "sine", 0.08); });
    },
    unlock() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.35, "sine", 0.12)); },
    isMuted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem("emergencias_mute", muted ? "1" : "0"); } catch (e) {} return muted; }
  };
})();
