// locks.js — the three locks' logic and their in-room overlay panels.
// Panels dim the room but never hide it: the clock clue stays visible
// while the keypad is open, so the deduction happens on one frame.

import { rr, fillRR, grad, text, brassPlate, SYMBOL_GLYPH, SYMBOL_NAME } from "./paint.js";
import { W, H, INVENTORY_Y } from "./layout.js";
import { KEYPAD_CODE, DIAL_ORDER, DIAL_SYMBOLS, say, progress } from "./state.js";
import { sfx } from "./audio.js";

export function tryKeypadDigit(state, digit) {
  const now = performance.now();
  if (state.locks.keypad || now < state.keypadLockedUntil) return;
  if (digit === "C") { state.keypadEntry = ""; sfx.click(); return; }
  if (digit === "⏎" || digit === "Enter") { submitKeypad(state); return; }
  if (!/^[0-9]$/.test(digit) || state.keypadEntry.length >= 4) return;
  state.keypadEntry += digit;
  sfx.beep();
  if (state.keypadEntry.length === 4) submitKeypad(state);
}

function submitKeypad(state) {
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    state.panel = null;
    progress(state);
    sfx.accept();
    say(state, "0437 — Lock II opens. The dial cage rattles free. One lock left: wind moon, star, sun.", 9);
  } else {
    state.keypadWrong++;
    state.keypadEntry = "";
    state.shake = performance.now() + 320;
    if (state.keypadWrong >= 3) {
      state.keypadLockedUntil = performance.now() + 10000;
      state.keypadWrong = 0;
      sfx.jam();
      say(state, "Three wrong counts — the keypad locks for 10 seconds. The clock stopped at 4:37; the ledger says hour, then minute.", 9);
    } else {
      sfx.reject();
      say(state, "Wrong count. The room already told you the number — look at the clock, read the ledger.", 7);
    }
  }
}

export function turnDialRing(state, ring, dir) {
  const now = performance.now();
  if (state.locks.dial || now < state.dialJammedUntil) return;
  const n = DIAL_SYMBOLS.length;
  state.dialRings[ring] = (state.dialRings[ring] + dir + n) % n;
  sfx.ratchet();
}

export function seatDial(state) {
  const now = performance.now();
  if (state.locks.dial || now < state.dialJammedUntil) return;
  const chosen = state.dialRings.map((i) => DIAL_SYMBOLS[i]);
  state.dialAttempts++;
  if (chosen.join(",") === DIAL_ORDER.join(",")) {
    state.locks.dial = true;
    state.panel = null;
    state.escaped = true;
    state.escapeTime = state.elapsed;
    progress(state);
    sfx.doorOpen();
    setTimeout(() => sfx.birds(), 900);
    say(state, "Moon, star, sun — Lock III seats with a deep clunk. The door swings into dawn. You escaped!", 12);
  } else {
    // No per-ring feedback: brute force jams, understanding opens.
    const jamSeconds = Math.min(20 + (state.dialAttempts - 1) * 20, 60);
    state.dialJammedUntil = now + jamSeconds * 1000;
    state.dialRings = [2, 0, 1];
    state.shake = now + 420;
    sfx.jam();
    say(state, `The rings refuse to seat and jam for ${jamSeconds}s. No ring tells you if it was right — the shelf spines do: moon, star, sun.`, 10);
  }
}

// ---- overlay panels -------------------------------------------------------

function panelFrame(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(6,8,16,0.62)";
  ctx.fillRect(0, 56, W, INVENTORY_Y - 56);
  const x = 340, y = 118, w = 600, h = 520;
  fillRR(ctx, x, y, w, h, 18, grad(ctx, x, y, x, y + h, [[0, "#24304a"], [1, "#141c2e"]]));
  ctx.strokeStyle = "#e3b34f"; ctx.lineWidth = 3.4;
  rr(ctx, x, y, w, h, 18); ctx.stroke();
  text(ctx, title, x + w / 2, y + 44, 34, "#f6e8c8");
  text(ctx, subtitle, x + w / 2, y + 82, 16.5, "#c8b490", "center", "normal");
  // Close button
  fillRR(ctx, x + w - 58, y + 16, 42, 42, 9, "#3c4454");
  text(ctx, "✕", x + w - 37, y + 38, 24, "#f6e8c8");
  return { x, y, w, h };
}

export const PANEL_CLOSE = { x: 882, y: 134, w: 42, h: 42 };
export const KEYPAD_KEYS = [];
export const DIAL_CONTROLS = [];

export function paintPanel(ctx, state, now) {
  if (!state.panel) return;
  if (state.panel === "keypad") paintKeypadPanel(ctx, state, now);
  else if (state.panel === "dial") paintDialPanel(ctx, state, now);
  else if (state.panel === "ledger") paintLedgerPanel(ctx, state);
  else if (state.panel === "clock") paintClockPanel(ctx, state);
}

function paintKeypadPanel(ctx, state, now) {
  const p = panelFrame(ctx, "LOCK II · KEYPAD", "The ledger: “Count — hour then minute, zero-padded.”  The clock stopped at 4:37.");
  const locked = now < state.keypadLockedUntil;
  fillRR(ctx, p.x + 150, p.y + 112, 300, 66, 10, locked ? "#5c2019" : "#0d2b1a");
  ctx.strokeStyle = "#e3b34f"; ctx.lineWidth = 2.4;
  rr(ctx, p.x + 150, p.y + 112, 300, 66, 10); ctx.stroke();
  const shown = locked
    ? "LOCKED " + Math.ceil((state.keypadLockedUntil - now) / 1000) + "s"
    : (state.keypadEntry + "····").slice(0, 4).split("").join("  ");
  text(ctx, shown, p.x + p.w / 2, p.y + 146, 40, locked ? "#ff9a8a" : "#b8e06a", "center", "bold", "'Courier New', monospace");
  KEYPAD_KEYS.length = 0;
  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
  digits.forEach((dg, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = p.x + 168 + col * 92, by = p.y + 198 + row * 72;
    KEYPAD_KEYS.push({ digit: dg, x: bx, y: by, w: 80, h: 60 });
    fillRR(ctx, bx, by, 80, 60, 10, grad(ctx, bx, by, bx, by + 60, [[0, "#46536a"], [1, "#232c3e"]]));
    ctx.strokeStyle = "rgba(246,232,200,0.4)"; ctx.lineWidth = 1.8;
    rr(ctx, bx, by, 80, 60, 10); ctx.stroke();
    text(ctx, dg, bx + 40, by + 31, 32, "#f6e8c8", "center", "bold", "'Courier New', monospace");
  });
  text(ctx, "Type digits on your keyboard too · Esc closes", p.x + p.w / 2, p.y + p.h - 26, 16, "#c8b490", "center", "normal");
}

function paintDialPanel(ctx, state, now) {
  const p = panelFrame(ctx, "LOCK III · DIAL RING", "The ledger: “Wind as the shelf remembers.”  Three spines: moon, star, sun.");
  const jammed = now < state.dialJammedUntil;
  DIAL_CONTROLS.length = 0;
  const names = ["OUTER", "MIDDLE", "INNER"];
  for (let ring = 0; ring < 3; ring++) {
    const cx = p.x + 130 + ring * 170, cy = p.y + 250;
    text(ctx, names[ring] + " RING", cx, cy + 162, 16, "#c8b490");
    // Prev / next symbol ghosts
    const cur = state.dialRings[ring];
    const n = DIAL_SYMBOLS.length;
    text(ctx, SYMBOL_GLYPH[DIAL_SYMBOLS[(cur + n - 1) % n]], cx, cy - 74, 34, "rgba(220,228,240,0.4)");
    text(ctx, SYMBOL_GLYPH[DIAL_SYMBOLS[(cur + 1) % n]], cx, cy + 78, 34, "rgba(220,228,240,0.4)");
    ctx.fillStyle = jammed ? "#4a2420" : "#2a3444";
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = jammed ? "#c45138" : "#e3b34f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.stroke();
    text(ctx, SYMBOL_GLYPH[DIAL_SYMBOLS[cur]], cx, cy - 12, 62, "#ffe9b0");
    text(ctx, SYMBOL_NAME[DIAL_SYMBOLS[cur]], cx, cy + 36, 19, "#f6e8c8");
    for (const [dir, label, by] of [[-1, "▲", cy - 128], [1, "▼", cy + 104]]) {
      const btn = { ring, dir, x: cx - 34, y: by, w: 68, h: 40 };
      DIAL_CONTROLS.push(btn);
      fillRR(ctx, btn.x, btn.y, btn.w, btn.h, 9, "#3c4a63");
      text(ctx, label, cx, by + 21, 22, "#f6e8c8");
    }
  }
  const seat = { seat: true, x: p.x + 190, y: p.y + 428, w: 220, h: 56 };
  DIAL_CONTROLS.push(seat);
  brassPlate(ctx, seat.x, seat.y, seat.w, seat.h, 12);
  text(ctx, jammed ? "JAMMED " + Math.ceil((state.dialJammedUntil - now) / 1000) + "s" : "SEAT THE RINGS", seat.x + seat.w / 2, seat.y + 29, 24, "#4a2f08");
  text(ctx, "All three rings check at once — no ring leaks whether it was right.", p.x + p.w / 2, p.y + p.h - 22, 16, "#c8b490", "center", "normal");
}

function paintLedgerPanel(ctx, state) {
  const p = panelFrame(ctx, "THE CLOCKMAKER'S LEDGER", "Last page, in a careful hand:");
  fillRR(ctx, p.x + 70, p.y + 112, p.w - 140, 330, 8, "#f6e8c8");
  ctx.strokeStyle = "#c8a86a"; ctx.lineWidth = 2;
  rr(ctx, p.x + 70, p.y + 112, p.w - 140, 330, 8); ctx.stroke();
  const lines = [
    ["“Three locks, in their order:", 26, "#33200f"],
    ["I — KEY.   II — COUNT.   III — WIND.", 30, "#8e3320"],
    ["", 14, "#33200f"],
    ["Count: hour then minute, zero-padded,", 24, "#33200f"],
    ["as the stopped clock shows it.", 24, "#33200f"],
    ["", 14, "#33200f"],
    ["Wind as the shelf remembers —", 24, "#33200f"],
    ["three spines that never move:  ☾  ★  ☀", 28, "#8e3320"],
    ["", 14, "#33200f"],
    ["Dawn does the rest. — E. Vane, clockmaker”", 21, "#5a4632"],
  ];
  lines.forEach(([line, size, color], i) => {
    text(ctx, line, p.x + p.w / 2, p.y + 152 + i * 31, size, color, "center", i === 1 || i === 7 ? "bold" : "normal");
  });
  text(ctx, "Esc closes · the brass key sleeps in the clock panel", p.x + p.w / 2, p.y + p.h - 30, 16, "#c8b490", "center", "normal");
}

function paintClockPanel(ctx, state) {
  const p = panelFrame(ctx, "THE STOPPED CLOCK", "Its hands have not moved since 4:37. Something is screwed shut below.");
  const cx = p.x + p.w / 2, cy = p.y + 268, r = 128;
  ctx.fillStyle = "#f6e8c8";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c99b45"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  const roman = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  roman.forEach((label, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    text(ctx, label, cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30), 24, "#33200f");
  });
  const hourA = ((4 + 37 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (37 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#1c2432"; ctx.lineCap = "round";
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 68, cy + Math.sin(hourA) * 68); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 102, cy + Math.sin(minA) * 102); ctx.stroke();
  ctx.fillStyle = "#c45138";
  ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
  text(ctx, "4 : 37", cx, cy + 62, 34, "#8e3320");
  text(ctx, state.panelOpen ? "Panel open: brass key taken, ☾ ★ ☀ engraved inside." : "Four screws hold the pendulum panel. A screwdriver would fit.", cx, p.y + p.h - 34, 18, "#c8b490", "center", "normal");
}
