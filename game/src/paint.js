// paint.js — shared Canvas2D painting helpers: wood, brass, glass, glow.
// No image assets anywhere; the whole room is painted with these.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, fill) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// Deterministic pseudo-random from a seed, so wood grain and stars are
// identical every frame (no flicker, screenshots reproducible).
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function woodPanel(ctx, x, y, w, h, base, dark, seed = 7) {
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, dark], [0.18, base], [0.55, base], [1, dark]]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = "rgba(40,20,8,0.28)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < Math.max(4, w / 26); i++) {
    const gx = x + rnd() * w;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.bezierCurveTo(gx + (rnd() - 0.5) * 14, y + h * 0.33, gx + (rnd() - 0.5) * 14, y + h * 0.66, gx + (rnd() - 0.5) * 8, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

export function brassPlate(ctx, x, y, w, h, r = 10) {
  fillRR(ctx, x, y, w, h, r, grad(ctx, x, y, x, y + h, [[0, "#f2cd7e"], [0.45, "#d9a84e"], [0.55, "#b9822e"], [1, "#8a5c1c"]]));
  ctx.strokeStyle = "rgba(70,42,6,0.85)";
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, r); ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,200,0.55)";
  ctx.lineWidth = 1.4;
  rr(ctx, x + 3, y + 3, w - 6, h - 6, Math.max(2, r - 3)); ctx.stroke();
  for (const [sx, sy] of [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + h - 11], [x + w - 11, y + h - 11]]) {
    ctx.fillStyle = "#7a521a";
    ctx.beginPath(); ctx.arc(sx, sy, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(50,30,4,0.9)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx + 3, sy); ctx.stroke();
  }
}

export function glowPool(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = radial(ctx, x, y, r, [[0, color], [1, "rgba(0,0,0,0)"]]);
  ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function text(ctx, str, x, y, size, color, align = "center", weight = "bold", font = "Georgia, 'Times New Roman', serif") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function plaque(ctx, x, y, label, open) {
  brassPlate(ctx, x - 30, y - 19, 60, 38, 8);
  text(ctx, label, x, y + 1, 24, open ? "#1d5c2e" : "#4a2f08");
  if (open) {
    ctx.fillStyle = "#39d353";
    ctx.beginPath(); ctx.arc(x + 24, y - 13, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#0d3316"; ctx.lineWidth = 1.6; ctx.stroke();
  }
}

// Item icons, drawn large enough to read in the inventory bar and in a
// shrunk contact sheet: iron key, screwdriver, ledger, brass key.
export function drawKeyIcon(ctx, x, y, s, metal, dark) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.5); ctx.scale(s, s);
  ctx.strokeStyle = metal; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(-16, 0, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(30, 0); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, 13); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(30, 16); ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-16, 0, 12, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

export function drawScrewdriverIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.6); ctx.scale(s, s);
  fillRR(ctx, -34, -8, 34, 16, 7, grad(ctx, 0, -8, 0, 8, [[0, "#e0654a"], [0.5, "#c45138"], [1, "#8e3320"]]));
  ctx.fillStyle = "rgba(255,220,200,0.5)"; ctx.fillRect(-32, -5, 30, 3);
  ctx.fillStyle = "#c8ccd4"; ctx.fillRect(0, -3, 30, 6);
  ctx.fillStyle = "#8f96a3"; ctx.fillRect(30, -4.5, 7, 9);
  ctx.restore();
}

export function drawLedgerIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(s, s);
  fillRR(ctx, -20, -27, 40, 54, 4, grad(ctx, -20, 0, 20, 0, [[0, "#5d2f1d"], [0.5, "#7c4128"], [1, "#4c2515"]]));
  ctx.strokeStyle = "#e3b34f"; ctx.lineWidth = 2;
  rr(ctx, -15, -22, 30, 44, 3); ctx.stroke();
  text(ctx, "I·II·III", 0, -8, 11, "#f6e8c8");
  ctx.strokeStyle = "rgba(246,232,200,0.75)"; ctx.lineWidth = 1.6;
  for (const ly of [4, 12, 20]) { ctx.beginPath(); ctx.moveTo(-11, ly); ctx.lineTo(11, ly); ctx.stroke(); }
  ctx.restore();
}

export const SYMBOL_GLYPH = { moon: "☾", star: "★", sun: "☀", key: "⚷", gear: "⚙", bell: "♪" };
export const SYMBOL_NAME = { moon: "MOON", star: "STAR", sun: "SUN", key: "KEY", gear: "GEAR", bell: "BELL" };
