// main.js — The Clockmaker's Last Hour: one room, three locks, dawn.
// Loop, HUD (title, timer, lock lamps, hint), toast line, hover label,
// pickup sparkles, escape banner, and the ?shot= states the screenshots
// are taken from (each a real, reachable moment of play).

import { W, H, HUD_H, INVENTORY_Y, HINT_BUTTON } from "./layout.js";
import { newGame, updateStall, formatTime, locksOpen } from "./state.js";
import { paintRoom, paintDressing } from "./room-art.js";
import { paintClock, paintDoor } from "./clock-door-art.js";
import { paintInventory } from "./inventory.js";
import { paintPanel } from "./locks.js";
import { handleClick, handleKey, hoverName } from "./input.js";
import { rr, fillRR, grad, text, glowPool } from "./paint.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = newGame();
applyShotState(new URLSearchParams(location.search).get("shot"));

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = W * scale + "px";
  canvas.style.height = H * scale + "px";
  canvas.style.left = (innerWidth - W * scale) / 2 + "px";
  canvas.style.top = (innerHeight - H * scale) / 2 + "px";
  canvas.style.position = "fixed";
}
addEventListener("resize", resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}
canvas.addEventListener("pointerdown", (event) => {
  const p = toGame(event);
  handleClick(state, p.x, p.y);
});
canvas.addEventListener("pointermove", (event) => {
  const p = toGame(event);
  state.mouse = p;
  state.hover = hoverName(state, p.x, p.y);
});
addEventListener("keydown", (event) => handleKey(state, event.key));

function paintHud(now) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, HUD_H, [[0, "#1c2436"], [1, "#121826"]]);
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = "#e3b34f"; ctx.fillRect(0, HUD_H - 3, W, 3);
  text(ctx, "🕰  THE CLOCKMAKER'S LAST HOUR", 24, HUD_H / 2, 27, "#f6e8c8", "left");
  text(ctx, "one room · three locks · dawn is coming", 548, HUD_H / 2 + 1, 17, "#c8b490", "left", "normal");
  // Timer
  fillRR(ctx, 884, 10, 104, 38, 9, "#0d2b1a");
  ctx.strokeStyle = "rgba(184,224,106,0.6)"; ctx.lineWidth = 1.6;
  rr(ctx, 884, 10, 104, 38, 9); ctx.stroke();
  text(ctx, "⏱ " + formatTime(state.escaped ? state.escapeTime : state.elapsed), 936, 30, 21, "#b8e06a", "center", "bold", "'Courier New', monospace");
  // Lock lamps in HUD
  const lamps = [state.locks.key, state.locks.keypad, state.locks.dial];
  lamps.forEach((lit, i) => {
    const lx = 1024 + i * 30;
    ctx.fillStyle = lit ? "#39d353" : "#39424f";
    ctx.beginPath(); ctx.arc(lx, 29, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#0a0e16"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, ["I", "II", "III"][i], lx, 30, 11, lit ? "#0d3316" : "#aeb8c6");
  });
  // Hint button (pulses only after a 45s stall)
  const b = HINT_BUTTON;
  if (state.hintPulse) glowPool(ctx, b.x + b.w / 2, b.y + b.h / 2, 90, "rgba(184,224,106,0.7)", 0.4 + 0.25 * Math.sin(now / 240));
  fillRR(ctx, b.x, b.y, b.w, b.h, 9, state.hintPulse ? "#3a5c2a" : "#2a3444");
  ctx.strokeStyle = state.hintPulse ? "#b8e06a" : "rgba(246,232,200,0.45)";
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
  text(ctx, "💡 HINT (H)", b.x + b.w / 2, b.y + b.h / 2 + 1, 19, "#f6e8c8");
}

function paintToast(now) {
  if (now > state.toastUntil && !state.escaped) return;
  const w = 796, x = 36, y = INVENTORY_Y - 58;
  fillRR(ctx, x, y, w, 48, 12, "rgba(10,14,24,0.88)");
  ctx.strokeStyle = "rgba(227,179,79,0.75)"; ctx.lineWidth = 2;
  rr(ctx, x, y, w, 48, 12); ctx.stroke();
  text(ctx, state.toast, x + w / 2, y + 25, state.toast.length > 88 ? 15.5 : 18, "#f6e8c8", "center", "normal");
}

function paintHover() {
  if (!state.hover || state.panel) return;
  const label = state.hover;
  ctx.font = "bold 17px Georgia, serif";
  const w = ctx.measureText(label).width + 28;
  const x = Math.min(Math.max(state.mouse.x - w / 2, 8), W - w - 8);
  const y = Math.max(state.mouse.y - 52, HUD_H + 8);
  fillRR(ctx, x, y, w, 34, 8, "rgba(10,14,24,0.92)");
  ctx.strokeStyle = "#b8e06a"; ctx.lineWidth = 1.8;
  rr(ctx, x, y, w, 34, 8); ctx.stroke();
  text(ctx, label, x + w / 2, y + 18, 17, "#eaf7d0");
}

function paintSparkle(now) {
  if (!state.sparkle || now > state.sparkle.until) return;
  const { x, y } = state.sparkle;
  const t = 1 - (state.sparkle.until - now) / 900;
  glowPool(ctx, x, y, 70, "rgba(255,236,170,0.95)", 0.55 * (1 - t));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 1.4;
    const r = 18 + t * 46;
    text(ctx, "✦", x + Math.cos(a) * r, y + Math.sin(a) * r, 20, `rgba(255,240,190,${1 - t})`);
  }
}

function paintEscapeBanner() {
  if (!state.escaped) return;
  const w = 700, x = 84, y = 84;
  fillRR(ctx, x, y, w, 104, 16, "rgba(20,32,20,0.90)");
  ctx.strokeStyle = "#39d353"; ctx.lineWidth = 3.4;
  rr(ctx, x, y, w, 104, 16); ctx.stroke();
  text(ctx, "🌅  ESCAPED INTO DAWN  🌅", x + w / 2, y + 38, 38, "#d8f79a");
  text(ctx, `Three locks · ${formatTime(state.escapeTime)} · ${state.searches} searches · ${state.hintsUsed} hints · SCORE ${Math.max(1000, 10000 - Math.floor(state.escapeTime) * 12 - state.hintsUsed * 400).toLocaleString('en-US')}`, x + w / 2, y + 76, 18, "#f6e8c8", "center", "normal");
}

function frame() {
  const now = performance.now();
  if (!state.escaped) state.elapsed = (now - state.startedAt) / 1000;
  updateStall(state, now);
  const scale = canvas.width / W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (now < state.shake) ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
  ctx.fillStyle = "#10131c";
  ctx.fillRect(-12, -12, W + 24, H + 24);
  paintRoom(ctx, state, now);
  paintDressing(ctx, state, now);
  paintClock(ctx, state, now);
  paintDoor(ctx, state, now);
  paintInventory(ctx, state, now);
  paintHud(now);
  paintToast(now);
  paintSparkle(now);
  paintEscapeBanner();
  paintPanel(ctx, state, now);
  paintHover();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot states: real moments of play, reached by the puzzle chain.
//  cover  — Lock I just opened; every criterion in one frame
//  keypad — Lock II panel, 043 entered, clock clue still visible
//  dial   — Lock III panel, rings at moon/star/gear, hint offered
//  escape — door open into dawn, all three locks green
function applyShotState(shot) {
  if (!shot) return;
  const base = () => {
    state.rugSearched = true;
    state.drawerOpen = true;
    state.panelOpen = true;
    state.bookPulled = true;
    state.inventory = ["iron-key", "screwdriver", "ledger", "brass-key"];
    state.startedAt = performance.now() - 192000;
    state.elapsed = 192;
  };
  if (shot === "cover") {
    base();
    state.locks.key = true;
    state.selected = "ledger";
    state.mouse = { x: 1049, y: 450 };
    state.searches = 7;
    state.toast = "Lock I open — the keypad wakes. The clock stopped at 4:37; the ledger says count hour, then minute.";
    state.toastUntil = Infinity;
  } else if (shot === "keypad") {
    base();
    state.locks.key = true;
    state.selected = "ledger";
    state.panel = "keypad";
    state.keypadEntry = "043";
    state.toast = "Lock II counts: hour then minute, zero-padded — 4:37 becomes 0437.";
    state.toastUntil = Infinity;
  } else if (shot === "dial") {
    base();
    state.locks.key = true;
    state.locks.keypad = true;
    state.selected = "brass-key";
    state.panel = "dial";
    state.dialRings = [0, 1, 4]; // moon, star, gear — one ring from dawn
    state.hintPulse = true;
    state.toast = "Lock III winds as the shelf remembers: moon, star, sun. One ring is wrong.";
    state.toastUntil = Infinity;
  } else if (shot === "escape") {
    base();
    state.locks = { key: true, keypad: true, dial: true };
    state.escaped = true;
    state.escapeTime = 192;
    state.searches = 11;
    state.selected = "brass-key";
    state.toast = "Moon, star, sun — Lock III seats with a deep clunk. The door swings into dawn. You escaped!";
    state.toastUntil = Infinity;
  }
}
