// clock-door-art.js — the two heroes of the frame: the grandfather clock
// stopped at 4:37 (the clue hidden in plain sight, hands spread wide so
// it reads in a thumbnail) and the arched door carrying three locks big
// enough to name at a glance: I keyhole, II keypad, III dial ring.

import { rr, fillRR, grad, radial, woodPanel, brassPlate, glowPool, text, plaque, drawKeyIcon, SYMBOL_GLYPH } from "./paint.js";
import { CLOCK, CLOCK_FACE, CLOCK_PANEL, DOOR, LOCK_KEY, KEYPAD, DIAL } from "./layout.js";
import { CLOCK_TIME, DIAL_SYMBOLS } from "./state.js";
import { paintGear } from "./room-art.js";

const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

export function paintClock(ctx, state, now) {
  const { x, y, w, h } = CLOCK;
  // Case
  woodPanel(ctx, x, y + 40, w, h - 40, "#5f4023", "#2e1d11", 51);
  ctx.strokeStyle = "#1c0f04"; ctx.lineWidth = 4;
  ctx.strokeRect(x, y + 40, w, h - 40);
  // Hood arch + finials
  ctx.fillStyle = grad(ctx, x, y, x, y + 90, [[0, "#7a5636"], [1, "#453014"]]);
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 96); ctx.lineTo(x - 8, y + 62);
  ctx.arc(x + w / 2, y + 62, w / 2 + 8, Math.PI, 0);
  ctx.lineTo(x + w + 8, y + 96); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#1c0f04"; ctx.lineWidth = 3; ctx.stroke();
  for (const fx of [x + 6, x + w / 2, x + w - 6]) {
    ctx.fillStyle = "#e3b34f";
    ctx.beginPath(); ctx.arc(fx, y + (fx === x + w / 2 ? -2 : 34), 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a5c1c"; ctx.lineWidth = 2; ctx.stroke();
  }
  paintClockFace(ctx, state);
  // Waist: glass door, pendulum (still — the clock is stopped), weights
  const gx = x + 34, gy = y + 252, gw = w - 68, gh = 196;
  ctx.fillStyle = "rgba(16,24,36,0.88)";
  fillRR(ctx, gx, gy, gw, gh, 40, "rgba(16,24,36,0.88)");
  ctx.strokeStyle = "#8a6d3a"; ctx.lineWidth = 3;
  rr(ctx, gx, gy, gw, gh, 40); ctx.stroke();
  const swing = state.locks.key ? Math.sin(now / 620) * 0.16 : 0.22;
  const px = x + w / 2, py = gy + 16;
  const bx = px + Math.sin(swing) * 132, by = py + Math.cos(swing) * 132;
  ctx.strokeStyle = "#c99b45"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = grad(ctx, bx - 26, by - 26, bx + 26, by + 26, [[0, "#f2cd7e"], [1, "#a8742a"]]);
  ctx.beginPath(); ctx.arc(bx, by, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6e4a12"; ctx.lineWidth = 2.4; ctx.stroke();
  for (const wx of [gx + 24, gx + gw - 24]) {
    ctx.strokeStyle = "rgba(201,155,69,0.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wx, gy + 8); ctx.lineTo(wx, gy + 118); ctx.stroke();
    fillRR(ctx, wx - 9, gy + 118, 18, 44, 8, "#a8742a");
  }
  ctx.fillStyle = "rgba(220,240,255,0.13)";
  ctx.beginPath();
  ctx.moveTo(gx + 18, gy + gh - 10); ctx.lineTo(gx + 62, gy + 14); ctx.lineTo(gx + 88, gy + 14); ctx.lineTo(gx + 44, gy + gh - 10);
  ctx.closePath(); ctx.fill();
  paintClockPanel(ctx, state, now);
  // Base plinth
  woodPanel(ctx, x - 6, y + h - 34, w + 12, 34, "#453014", "#241407", 53);
}

function paintClockFace(ctx, state) {
  const { x, y, r } = CLOCK_FACE;
  ctx.fillStyle = grad(ctx, x - r, y - r, x + r, y + r, [[0, "#f2cd7e"], [0.6, "#c99b45"], [1, "#8a5c1c"]]);
  ctx.beginPath(); ctx.arc(x, y, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = radial(ctx, x - 22, y - 26, r + 30, [[0, "#fff8e2"], [0.75, "#f6e8c8"], [1, "#e2cf9e"]]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a5c1c"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r - 4, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    text(ctx, ROMAN[i], x + Math.cos(a) * (r - 21), y + Math.sin(a) * (r - 21), i % 3 === 0 ? 21 : 16, "#33200f");
  }
  // Hands stopped at 4:37 — spread apart, readable at thumbnail size.
  const hourA = ((CLOCK_TIME.hour % 12) + CLOCK_TIME.minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = CLOCK_TIME.minute / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#1c2432"; ctx.lineCap = "round";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(hourA) * 44, y + Math.sin(hourA) * 44); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(minA) * 66, y + Math.sin(minA) * 66); ctx.stroke();
  ctx.fillStyle = "#c45138";
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  fillRR(ctx, x - 52, y + 24, 104, 24, 12, "rgba(246,232,200,0.92)");
  text(ctx, "STOPPED 4:37", x, y + 37, 15, "#8e3320");
  if (!state.locks.keypad) glowPool(ctx, x, y, 120, "rgba(255,230,170,0.5)", 0.18);
}

function paintClockPanel(ctx, state, now) {
  const p = CLOCK_PANEL;
  if (state.panelOpen) {
    ctx.fillStyle = "#140d06";
    fillRR(ctx, p.x, p.y, p.w, p.h, 8, "#140d06");
    ctx.strokeStyle = "#8a6d3a"; ctx.lineWidth = 3;
    rr(ctx, p.x, p.y, p.w, p.h, 8); ctx.stroke();
    paintGear(ctx, p.x + 44, p.y + 52, 30, now / 5000);
    paintGear(ctx, p.x + 104, p.y + 92, 22, -now / 3800);
    paintGear(ctx, p.x + 52, p.y + 128, 18, now / 3200);
    // Engraved dial order inside the panel
    brassPlate(ctx, p.x + 14, p.y + p.h - 46, p.w - 28, 34, 6);
    text(ctx, "☾  ★  ☀", p.x + p.w / 2, p.y + p.h - 28, 24, "#4a2f08");
    // The opened panel door, swung aside
    ctx.save();
    ctx.translate(p.x + p.w + 4, p.y);
    ctx.transform(0.32, 0.06, 0, 1, 0, 0);
    woodPanel(ctx, 0, 0, p.w * 0.8, p.h, "#6b4a2c", "#33200f", 57);
    ctx.strokeStyle = "#241407"; ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, p.w * 0.8 - 16, p.h - 16);
    ctx.restore();
  } else {
    woodPanel(ctx, p.x, p.y, p.w, p.h, "#6b4a2c", "#33200f", 57);
    ctx.strokeStyle = "#241407"; ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 9, p.y + 9, p.w - 18, p.h - 18);
    for (const [sx, sy] of [[p.x + 18, p.y + 18], [p.x + p.w - 18, p.y + 18], [p.x + 18, p.y + p.h - 18], [p.x + p.w - 18, p.y + p.h - 18]]) {
      ctx.fillStyle = "#c8ccd4";
      ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5a606c"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(sx - 5, sy); ctx.lineTo(sx + 5, sy); ctx.stroke();
    }
    text(ctx, "PENDULUM", p.x + p.w / 2, p.y + 52, 17, "#f6e8c8");
    text(ctx, "PANEL", p.x + p.w / 2, p.y + 74, 17, "#f6e8c8");
    paintGear(ctx, p.x + p.w / 2, p.y + 128, 26, 0.4);
  }
}

export function paintDoor(ctx, state, now) {
  const d = DOOR;
  const open = state.escaped;
  // Stone arch surround
  ctx.fillStyle = grad(ctx, d.x, d.y, d.x + d.w, d.y, [[0, "#3c4454"], [0.5, "#556072"], [1, "#323a48"]]);
  ctx.beginPath();
  ctx.moveTo(d.x - 16, d.y + d.h); ctx.lineTo(d.x - 16, d.y + 150);
  ctx.arc(d.x + d.w / 2, d.y + 150, d.w / 2 + 16, Math.PI, 0);
  ctx.lineTo(d.x + d.w + 16, d.y + d.h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 3; ctx.stroke();
  // Dawn light behind the door, revealed as it opens
  if (open) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h); ctx.lineTo(d.x, d.y + 150);
    ctx.arc(d.x + d.w / 2, d.y + 150, d.w / 2, Math.PI, 0);
    ctx.lineTo(d.x + d.w, d.y + d.h); ctx.closePath(); ctx.clip();
    ctx.fillStyle = grad(ctx, 0, d.y, 0, d.y + d.h, [[0, "#fff3cf"], [0.55, "#ffd9a0"], [1, "#ffb877"]]);
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = "#fff8e2";
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 330, 74, 0, Math.PI * 2); ctx.fill();
    glowPool(ctx, d.x + d.w / 2, d.y + 330, 380, "rgba(255,240,200,0.95)", 0.75);
    ctx.fillStyle = "rgba(90,60,40,0.55)";
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h); ctx.lineTo(d.x + 90, d.y + 470); ctx.lineTo(d.x + 190, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(d.x + d.w, d.y + d.h); ctx.lineTo(d.x + d.w - 110, d.y + 440); ctx.lineTo(d.x + d.w - 210, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Door leaf (swung open to the left when escaped)
  ctx.save();
  if (open) { ctx.translate(d.x + 6, 0); ctx.transform(0.40, 0.03, 0, 1, 0, 0); ctx.translate(-d.x, 0); }
  ctx.beginPath();
  ctx.moveTo(d.x, d.y + d.h); ctx.lineTo(d.x, d.y + 150);
  ctx.arc(d.x + d.w / 2, d.y + 150, d.w / 2, Math.PI, 0);
  ctx.lineTo(d.x + d.w, d.y + d.h); ctx.closePath();
  ctx.clip();
  woodPanel(ctx, d.x, d.y, d.w, d.h, open ? "#6b4a2c" : "#5a3a20", "#2a190a", 61);
  ctx.strokeStyle = "rgba(20,10,4,0.65)"; ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(d.x + (d.w / 5) * i, d.y + 40); ctx.lineTo(d.x + (d.w / 5) * i, d.y + d.h); ctx.stroke();
  }
  // Iron bands + studs
  for (const by of [d.y + 196, d.y + 586]) {
    ctx.fillStyle = "#262c38"; ctx.fillRect(d.x, by, d.w, 26);
    ctx.fillStyle = "#454f61";
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(d.x + 30 + i * 42, by + 13, 6, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
  if (!open) {
    paintLockKey(ctx, state, now);
    paintKeypadOnDoor(ctx, state, now);
    paintDialOnDoor(ctx, state, now);
  } else {
    plaque(ctx, d.x + 66, d.y + 250, "I", true);
    plaque(ctx, d.x + 66, d.y + 430, "II", true);
    plaque(ctx, d.x + 66, d.y + 610, "III", true);
  }
  // Three progress lamps above the arch
  const lamps = [state.locks.key, state.locks.keypad, state.locks.dial];
  lamps.forEach((lit, i) => {
    const lx = d.x + d.w / 2 + (i - 1) * 74, ly = d.y + 34;
    if (lit) glowPool(ctx, lx, ly, 54, "rgba(120,255,150,0.8)", 0.55);
    ctx.fillStyle = lit ? "#39d353" : "#39424f";
    ctx.beginPath(); ctx.arc(lx, ly, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#141a24"; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, ["I", "II", "III"][i], lx, ly + 1, 15, lit ? "#0d3316" : "#aeb8c6");
  });
}

function paintLockKey(ctx, state, now) {
  const c = LOCK_KEY;
  plaque(ctx, DOOR.x + 62, c.y, "I", state.locks.key);
  // Big brass escutcheon shield
  ctx.fillStyle = grad(ctx, c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r, [[0, "#f2cd7e"], [0.55, "#c99b45"], [1, "#8a5c1c"]]);
  ctx.beginPath();
  ctx.moveTo(c.x, c.y - c.r - 16);
  ctx.bezierCurveTo(c.x + c.r, c.y - c.r + 6, c.x + c.r - 6, c.y + 26, c.x, c.y + c.r + 22);
  ctx.bezierCurveTo(c.x - c.r + 6, c.y + 26, c.x - c.r, c.y - c.r + 6, c.x, c.y - c.r - 16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5e3d0c"; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,200,0.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(c.x, c.y - 8, 40, 0, Math.PI * 2); ctx.stroke();
  // Keyhole
  ctx.fillStyle = state.locks.key ? "#39d353" : "#160f04";
  ctx.beginPath(); ctx.arc(c.x, c.y - 14, 17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(c.x - 10, c.y - 4); ctx.lineTo(c.x + 10, c.y - 4); ctx.lineTo(c.x + 15, c.y + 42); ctx.lineTo(c.x - 15, c.y + 42);
  ctx.closePath(); ctx.fill();
  if (state.locks.key) drawKeyIcon(ctx, c.x + 4, c.y + 2, 1.05, "#f6e8c8", "#8a5c1c");
}

function paintKeypadOnDoor(ctx, state, now) {
  const k = KEYPAD;
  plaque(ctx, DOOR.x + 62, k.y + k.h / 2, "II", state.locks.keypad);
  brassPlate(ctx, k.x - 12, k.y - 12, k.w + 24, k.h + 24, 14);
  ctx.fillStyle = "#141a24";
  fillRR(ctx, k.x, k.y, k.w, k.h, 10, "#141a24");
  if (!state.locks.key) {
    // Shutter closed until Lock I opens
    ctx.fillStyle = "#3a2a18"; ctx.fillRect(k.x + 6, k.y + 6, k.w - 12, k.h - 12);
    ctx.strokeStyle = "rgba(227,179,79,0.5)"; ctx.lineWidth = 3;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(k.x + 6, k.y + 6 + i * 37); ctx.lineTo(k.x + k.w - 6, k.y + 6 + i * 37); ctx.stroke(); }
    text(ctx, "🔒", k.x + k.w / 2, k.y + 66, 44, "#f6e8c8");
    text(ctx, "KEYPAD", k.x + k.w / 2, k.y + 118, 24, "#f6e8c8");
    text(ctx, "shuttered — Lock I first", k.x + k.w / 2, k.y + 148, 16, "#c8b490", "center", "normal");
    return;
  }
  // Display
  const locked = now < state.keypadLockedUntil;
  fillRR(ctx, k.x + 14, k.y + 12, k.w - 28, 42, 7, locked ? "#5c2019" : "#0d2b1a");
  const shown = state.locks.keypad ? "0437 ✓" : locked ? "LOCKED" : (state.keypadEntry + "····").slice(0, 4).split("").join(" ");
  text(ctx, shown, k.x + k.w / 2, k.y + 34, 30, state.locks.keypad ? "#7dff9a" : locked ? "#ff9a8a" : "#b8e06a", "center", "bold", "'Courier New', monospace");
  // Digit grid
  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
  digits.forEach((dg, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = k.x + 16 + col * 56, by = k.y + 64 + row * 33;
    fillRR(ctx, bx, by, 48, 27, 6, grad(ctx, bx, by, bx, by + 27, [[0, "#3c4454"], [1, "#232a36"]]));
    ctx.strokeStyle = "rgba(246,232,200,0.35)"; ctx.lineWidth = 1.4;
    rr(ctx, bx, by, 48, 27, 6); ctx.stroke();
    text(ctx, dg, bx + 24, by + 14, 19, "#f6e8c8", "center", "bold", "'Courier New', monospace");
  });
  text(ctx, state.locks.keypad ? "LOCK II OPEN ✓" : "LOCK II · KEYPAD", k.x + k.w / 2, k.y - 26, 18, state.locks.keypad ? "#7dff9a" : "#f6e8c8");
}

function paintDialOnDoor(ctx, state, now) {
  const c = DIAL;
  plaque(ctx, DOOR.x + 62, c.y, "III", state.locks.dial);
  const jammed = now < state.dialJammedUntil;
  if (!state.locks.keypad) {
    // Cage bars until Lock II opens
    ctx.strokeStyle = "#454f61"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 8, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 7;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(c.x + i * 28, c.y - c.r - 2); ctx.lineTo(c.x + i * 28, c.y + c.r + 2); ctx.stroke();
    }
    text(ctx, "🔒", c.x, c.y - 12, 36, "#f6e8c8");
    text(ctx, "LOCK III · DIAL", c.x, c.y + 30, 19, "#f6e8c8");
    return;
  }
  // Three concentric symbol rings, current symbols at the top marker
  const ringR = [64, 46, 28];
  const ringFill = ["#2a3444", "#39465c", "#2a3444"];
  for (let ring = 0; ring < 3; ring++) {
    ctx.fillStyle = ringFill[ring];
    ctx.beginPath(); ctx.arc(c.x, c.y, ringR[ring], 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = jammed ? "#c45138" : "#e3b34f"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(c.x, c.y, ringR[ring], 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < DIAL_SYMBOLS.length; i++) {
      const a = -Math.PI / 2 + ((i - state.dialRings[ring]) / DIAL_SYMBOLS.length) * Math.PI * 2;
      const rr2 = ringR[ring] - 10;
      const isTop = i === state.dialRings[ring];
      text(ctx, SYMBOL_GLYPH[DIAL_SYMBOLS[i]], c.x + Math.cos(a) * rr2, c.y + Math.sin(a) * rr2, ring === 2 ? 17 : 20, isTop ? "#ffe9b0" : "rgba(220,228,240,0.55)");
    }
  }
  ctx.fillStyle = "#e3b34f";
  ctx.beginPath();
  ctx.moveTo(c.x - 11, c.y - c.r - 20); ctx.lineTo(c.x + 11, c.y - c.r - 20); ctx.lineTo(c.x, c.y - c.r - 2);
  ctx.closePath(); ctx.fill();
  text(ctx, state.locks.dial ? "LOCK III OPEN" : jammed ? "DIAL JAMMED" : "LOCK III · DIAL ☾★☀", c.x, c.y + c.r + 15, 16, state.locks.dial ? "#7dff9a" : jammed ? "#ff9a8a" : "#f6e8c8");
}
