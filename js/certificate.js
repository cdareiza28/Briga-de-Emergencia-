/* =========================================================
   CERTIFICADO DE PARTICIPACIÓN
   Canvas de 2200 x 1556 px (proporción A4 horizontal).
   ========================================================= */
const Certificate = (function () {
  const TEAL = "#007173", TEAL_D = "#004b4d", GREEN = "#00E28B";
  const GOLD = "#c8a24a", GOLD_L = "#f3dc94", GOLD_D = "#8a6a1f";
  const SERIF = "Georgia, 'Times New Roman', serif";
  const SANS = "'Segoe UI', Arial, sans-serif";

  function spaced(ctx, text, x, y, spacing) {
    const chars = [...text];
    const widths = chars.map(c => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let cx = x - total / 2;
    const prev = ctx.textAlign;
    ctx.textAlign = "left";
    chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + spacing; });
    ctx.textAlign = prev;
    return total;
  }
  function goldGradient(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, GOLD_D); g.addColorStop(0.35, GOLD_L); g.addColorStop(0.55, GOLD);
    g.addColorStop(0.8, GOLD_L); g.addColorStop(1, GOLD_D);
    return g;
  }
  function guilloche(ctx, cx, cy, R, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 1.2;
    for (let k = 0; k < 36; k++) {
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.02) {
        const r = R + 26 * Math.sin(6 * t + k * 0.17);
        const x = cx + r * Math.cos(t + k * 0.05) * 1.6;
        const y = cy + r * Math.sin(t + k * 0.05);
        t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function corner(ctx, x, y, sx, sy) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
    ctx.fillStyle = TEAL_D; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(360, 0); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();
    ctx.fillStyle = TEAL; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(280, 0); ctx.lineTo(0, 280); ctx.closePath(); ctx.fill();
    ctx.fillStyle = GREEN; ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(330, 0); ctx.lineTo(0, 330); ctx.lineTo(0, 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = goldGradient(ctx, 0, 0, 400, 400);
    ctx.beginPath(); ctx.moveTo(372, 0); ctx.lineTo(384, 0); ctx.lineTo(0, 384); ctx.lineTo(0, 372); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function seal(ctx, cx, cy, R, year) {
    ctx.save();
    [[-1, "#005c5e"], [1, TEAL]].forEach(([s, c]) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(cx + s * 30, cy + 40);
      ctx.lineTo(cx + s * 110, cy + R + 105);
      ctx.lineTo(cx + s * 70, cy + R + 85);
      ctx.lineTo(cx + s * 40, cy + R + 118);
      ctx.lineTo(cx + s * -20, cy + 60);
      ctx.closePath(); ctx.fill();
    });
    ctx.shadowColor = "#0006"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.fillStyle = goldGradient(ctx, cx - R, cy - R, cx + R, cy + R);
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * Math.PI * 2, r = i % 2 ? R : R * 0.92;
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath(); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD_L; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.74, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.52, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(R * 0.13)}px ${SANS}`;
    const chars = [..."EMERGENCIAS • CASOS REALES • "];
    const rr = R * 0.63;
    chars.forEach((c, i) => {
      const a = -Math.PI / 2 + (i / chars.length) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
      ctx.rotate(a + Math.PI / 2);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(c, 0, 0);
      ctx.restore();
    });
    Brand.drawIcon(ctx, cx - R * 0.2, cy - R * 0.36, R * 0.42, GREEN);
    ctx.fillStyle = GOLD_L; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = `800 ${Math.round(R * 0.105)}px ${SANS}`;
    ctx.fillText("COMPLETADO", cx, cy + R * 0.22);
    ctx.font = `700 ${Math.round(R * 0.12)}px ${SANS}`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(year), cx, cy + R * 0.38);
    ctx.restore();
  }

  function draw(canvas, data) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width = 2200, H = canvas.height = 1556;
    const name = data.name || "Participante";
    const date = data.dateISO ? new Date(data.dateISO) : new Date();
    const dateText = date.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
    ctx.textBaseline = "alphabetic";

    const bg = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7);
    bg.addColorStop(0, "#ffffff"); bg.addColorStop(1, "#f1efe6");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    guilloche(ctx, W / 2, H / 2 + 40, 300, TEAL, 0.05);
    ctx.save(); ctx.globalAlpha = 0.045; Brand.drawIcon(ctx, W / 2 - 260, H / 2 - 300, 620, TEAL); ctx.restore();

    corner(ctx, 0, 0, 1, 1);
    corner(ctx, W, H, -1, -1);
    ctx.strokeStyle = goldGradient(ctx, 0, 0, W, H); ctx.lineWidth = 6;
    ctx.strokeRect(60, 60, W - 120, H - 120);
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2;
    ctx.strokeRect(80, 80, W - 160, H - 160);

    Brand.drawCanvas(ctx, W - 520, 120, 92, { bg: TEAL });
    ctx.textAlign = "left";
    ctx.fillStyle = TEAL_D; ctx.font = `700 30px ${SANS}`;
    ctx.fillText("EMERGENCIAS", 420, 170);
    ctx.fillStyle = "#64748b"; ctx.font = `26px ${SANS}`;
    ctx.fillText("Experiencia educativa interactiva", 420, 208);

    ctx.textAlign = "center";
    ctx.fillStyle = TEAL_D;
    ctx.font = `700 150px ${SERIF}`;
    spaced(ctx, "CERTIFICADO", W / 2, 420, 18);
    ctx.fillStyle = goldGradient(ctx, W / 2 - 400, 0, W / 2 + 400, 0);
    ctx.font = `600 46px ${SANS}`;
    const sw = spaced(ctx, "DE PARTICIPACIÓN", W / 2, 495, 14);
    ctx.fillRect(W / 2 - sw / 2 - 190, 478, 150, 4);
    ctx.fillRect(W / 2 + sw / 2 + 40, 478, 150, 4);

    ctx.fillStyle = "#475569"; ctx.font = `italic 40px ${SERIF}`;
    ctx.fillText("Se otorga con orgullo a", W / 2, 600);

    let size = 132;
    ctx.font = `italic 700 ${size}px ${SERIF}`;
    while (ctx.measureText(name).width > W - 700 && size > 60) { size -= 4; ctx.font = `italic 700 ${size}px ${SERIF}`; }
    const ng = ctx.createLinearGradient(0, 640, 0, 740);
    ng.addColorStop(0, TEAL); ng.addColorStop(1, TEAL_D);
    ctx.fillStyle = ng;
    ctx.fillText(name, W / 2, 735);
    const nw = Math.max(700, ctx.measureText(name).width + 120);
    ctx.fillStyle = goldGradient(ctx, W / 2 - nw / 2, 0, W / 2 + nw / 2, 0);
    ctx.fillRect(W / 2 - nw / 2, 770, nw, 5);
    ctx.beginPath(); ctx.arc(W / 2, 772, 11, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#334155"; ctx.font = `38px ${SERIF}`;
    ctx.fillText("por su participación y por completar la experiencia educativa", W / 2, 860);
    ctx.fillStyle = TEAL_D; ctx.font = `700 64px ${SANS}`;
    ctx.fillText("Emergencias: Casos Reales", W / 2, 945);
    ctx.fillStyle = "#475569"; ctx.font = `32px ${SERIF}`;
    ctx.fillText("en la que recorrió seis escenarios y practicó cómo actuar ante una emergencia.", W / 2, 1005);

    const n = SCENARIOS.length, gap = 195, y0 = 1120, rowX = W / 2 - 130;
    SCENARIOS.forEach((s, i) => {
      const x = rowX + (i - (n - 1) / 2) * gap;
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = TEAL; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y0, 54, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y0, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.font = `52px Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif`;
      ctx.textBaseline = "middle"; ctx.fillStyle = "#0f172a"; ctx.fillText(s.icon, x, y0 + 4); ctx.textBaseline = "alphabetic";
      ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(x + 40, y0 - 40, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 22px ${SANS}`; ctx.fillText("✓", x + 40, y0 - 32);
      ctx.fillStyle = "#334155"; ctx.font = `600 22px ${SANS}`;
      const words = s.title.replace("Accidente con una ", "").replace("Accidente ", "").replace(" en una oficina", "");
      ctx.fillText(words.charAt(0).toUpperCase() + words.slice(1), x, y0 + 100);
    });

    const fy = 1360;
    ctx.textAlign = "center";
    [[480, dateText, "Fecha de emisión"], [1040, data.code || "—", "Código de verificación"]].forEach(([x, v, label]) => {
      ctx.fillStyle = "#0f172a"; ctx.font = `600 36px ${SANS}`;
      ctx.fillText(v, x, fy);
      ctx.fillStyle = goldGradient(ctx, x - 200, 0, x + 200, 0);
      ctx.fillRect(x - 210, fy + 22, 420, 3);
      ctx.fillStyle = "#64748b"; ctx.font = `24px ${SANS}`;
      ctx.fillText(label, x, fy + 60);
    });
    seal(ctx, 1810, 1235, 145, date.getFullYear());

    ctx.fillStyle = "#94a3b8"; ctx.font = `italic 20px ${SANS}`;
    ctx.fillText("Certificado de participación en una actividad educativa. No acredita formación profesional en atención de emergencias.", W / 2 - 130, H - 100);
  }

  function download(canvas, name) {
    const safe = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9 ]/g, "").trim().replace(/\s+/g, "_") || "participante";
    const a = document.createElement("a");
    a.download = `Certificado_Emergencias_${safe}.png`;
    a.href = canvas.toDataURL("image/png");
    document.body.appendChild(a); a.click(); a.remove();
  }
  function print(canvas) {
    const area = document.getElementById("printArea");
    area.innerHTML = "";
    const img = new Image();
    img.src = canvas.toDataURL("image/png");
    img.alt = "Certificado";
    area.appendChild(img);
    img.onload = () => window.print();
  }
  return { draw, download, print };
})();
