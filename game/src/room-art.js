// room-art.js — paints the clockmaker's workshop: teal panelled walls,
// arched dusk window, bookshelf whose spines hide the dial order in plain
// sight, work desk with lamp and drawer, worn rug with a folded corner.
// Light warms toward dawn as locks open (state.dawnAmount).

import { rr, fillRR, grad, radial, seeded, woodPanel, brassPlate, glowPool, text, drawKeyIcon } from "./paint.js";
import { W, HUD_H, INVENTORY_Y, WINDOW, SHELF, DESK, DRAWER, RUG, RUG_CORNER } from "./layout.js";
import { dawnAmount } from "./state.js";

export function paintRoom(ctx, state, now) {
  const dawn = dawnAmount(state);
  // Wall: oxide teal panels, warmer as dawn comes.
  ctx.fillStyle = grad(ctx, 0, HUD_H, 0, INVENTORY_Y, [
    [0, dawn > 0.6 ? "#2a5f5e" : "#1d4a4c"], [0.7, "#17393d"], [1, "#10262b"],
  ]);
  ctx.fillRect(0, HUD_H, W, INVENTORY_Y - HUD_H);
  ctx.strokeStyle = "rgba(246,232,200,0.10)";
  ctx.lineWidth = 2;
  for (let x = 128; x < W; x += 128) {
    ctx.strokeRect(x - 104, HUD_H + 26, 96, 420);
  }
  // Wainscot
  ctx.fillStyle = grad(ctx, 0, 560, 0, INVENTORY_Y, [[0, "#4a3220"], [1, "#2e1d11"]]);
  ctx.fillRect(0, 560, W, INVENTORY_Y - 560);
  ctx.fillStyle = "#6b4a2c"; ctx.fillRect(0, 556, W, 7);
  // Floor planks in perspective
  ctx.fillStyle = grad(ctx, 0, 640, 0, INVENTORY_Y, [[0, "#5a3d24"], [1, "#3a2716"]]);
  ctx.beginPath();
  ctx.moveTo(0, 668); ctx.lineTo(W, 668); ctx.lineTo(W, INVENTORY_Y); ctx.lineTo(0, INVENTORY_Y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(20,10,4,0.45)"; ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 52, 668); ctx.lineTo(640 + i * 108, INVENTORY_Y); ctx.stroke();
  }
  paintWindow(ctx, state, dawn, now);
  paintShelf(ctx, state);
  paintRug(ctx, state, now);
  paintDesk(ctx, state, now);
  // Lamp warmth + vignette unease
  glowPool(ctx, 500, 430, 340, "rgba(255,190,90,0.55)", 0.34);
  if (dawn > 0) glowPool(ctx, 1049, 390, 520, "rgba(255,214,140,0.6)", 0.10 + dawn * 0.22);
  ctx.fillStyle = radial(ctx, 640, 390, 780, [[0.55, "rgba(0,0,0,0)"], [1, "rgba(4,6,14,0.55)"]]);
  ctx.fillRect(0, HUD_H, W, INVENTORY_Y - HUD_H);
}

function paintWindow(ctx, state, dawn, now) {
  const { x, y, w, h } = WINDOW;
  // Arched frame
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.arc(x + w / 2, y + 90, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.clip();
  const sky = dawn >= 1
    ? [[0, "#ffd9a0"], [0.55, "#ffb877"], [1, "#ff9d6b"]]
    : dawn > 0
      ? [[0, "#3d4a7d"], [0.55, "#8a5a6e"], [1, "#e08a5a"]]
      : [[0, "#141c3d"], [0.6, "#27335f"], [1, "#4a3a63"]];
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, sky);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(42);
  ctx.fillStyle = "rgba(255,248,220,0.9)";
  for (let i = 0; i < 46; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * h * 0.62;
    ctx.globalAlpha = (1 - dawn) * (0.35 + rnd() * 0.65);
    ctx.fillRect(sx, sy, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
  // Moon, sinking as dawn comes; sun disc at full dawn.
  const mx = x + w * 0.68, my = y + 74 + dawn * 190;
  ctx.fillStyle = "#f6e8c8";
  ctx.beginPath(); ctx.arc(mx, my, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dawn >= 1 ? "#ffb877" : "#27335f";
  ctx.beginPath(); ctx.arc(mx + 12, my - 7, 21, 0, Math.PI * 2); ctx.fill();
  if (dawn >= 1) {
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(x + w / 2, y + h - 66, 34, 0, Math.PI * 2); ctx.fill();
    glowPool(ctx, x + w / 2, y + h - 66, 170, "rgba(255,220,150,0.8)", 0.5);
  }
  // Rooftops silhouette
  ctx.fillStyle = "rgba(10,12,26,0.92)";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  const roofs = [0.78, 0.66, 0.82, 0.6, 0.74, 0.86];
  roofs.forEach((r, i) => {
    const rx = x + (w / roofs.length) * i;
    ctx.lineTo(rx, y + h * r); ctx.lineTo(rx + w / roofs.length / 2, y + h * (r - 0.09)); ctx.lineTo(rx + w / roofs.length, y + h * r);
  });
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,196,96,0.95)";
  const rnd2 = seeded(9);
  for (let i = 0; i < 12; i++) ctx.fillRect(x + 12 + rnd2() * (w - 24), y + h * (0.72 + rnd2() * 0.2), 5, 7);
  ctx.restore();
  // Frame + mullions
  ctx.strokeStyle = "#3a2716"; ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.arc(x + w / 2, y + 90, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 196); ctx.lineTo(x + w - 4, y + 196); ctx.stroke();
  ctx.fillStyle = "#4a3220"; ctx.fillRect(x - 12, y + h, w + 24, 14);
}

const BOOK_COLORS = ["#7c2f26", "#206b6b", "#8a6d1f", "#3d4a7d", "#5d2f4d", "#2e5c3a", "#93502a", "#54456e"];

function paintShelf(ctx, state) {
  const { x, y, w, h } = SHELF;
  woodPanel(ctx, x, y, w, h, "#5a3d24", "#33200f", 21);
  ctx.strokeStyle = "#241407"; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  const rows = 3;
  for (let row = 0; row < rows; row++) {
    const ry = y + 14 + row * ((h - 20) / rows);
    const rh = (h - 20) / rows - 16;
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.fillRect(x + 12, ry, w - 24, rh);
    const rnd = seeded(100 + row * 17);
    let bx = x + 20;
    let bookIndex = 0;
    while (bx < x + w - 44) {
      const bw = 20 + rnd() * 15;
      const bh = rh - 8 - rnd() * 16;
      const isClueBook = row === 1 && bookIndex >= 4 && bookIndex <= 6;
      const lean = row === 0 && bookIndex === 7 ? 0.16 : 0;
      ctx.save();
      ctx.translate(bx + bw / 2, ry + rh);
      ctx.rotate(lean);
      const pulled = isClueBook && state.bookPulled && bookIndex === 5;
      ctx.fillStyle = isClueBook ? ["#274b73", "#6e5520", "#8a4a24"][bookIndex - 4] : BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
      ctx.fillRect(-bw / 2, -bh - (pulled ? 16 : 0), bw, bh);
      ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 1.4;
      ctx.strokeRect(-bw / 2, -bh - (pulled ? 16 : 0), bw, bh);
      ctx.strokeStyle = "rgba(246,232,200,0.65)";
      ctx.beginPath(); ctx.moveTo(-bw / 2 + 3, -bh + 9 - (pulled ? 16 : 0)); ctx.lineTo(bw / 2 - 3, -bh + 9 - (pulled ? 16 : 0)); ctx.stroke();
      if (isClueBook) {
        // The clue hidden in plain sight: three spines, moon star sun.
        text(ctx, ["☾", "★", "☀"][bookIndex - 4], 0, -bh / 2 - (pulled ? 16 : 0), 21, "#f6e8c8");
      }
      ctx.restore();
      bx += bw + 3;
      bookIndex++;
    }
    ctx.fillStyle = "#6b4a2c";
    ctx.fillRect(x + 8, ry + rh, w - 16, 9);
  }
  // Small clock + jar on top shelf ends
  ctx.fillStyle = "#e3b34f";
  ctx.beginPath(); ctx.arc(x + w - 42, y + 52, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f6e8c8";
  ctx.beginPath(); ctx.arc(x + w - 42, y + 52, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#33200f"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x + w - 42, y + 52); ctx.lineTo(x + w - 48, y + 42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 42, y + 52); ctx.lineTo(x + w - 33, y + 58); ctx.stroke();
}

function paintRug(ctx, state, now) {
  const { x, y, w, h } = RUG;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 34, y); ctx.lineTo(x + w - 34, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, "#7c2f26"], [1, "#5c2019"]]);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#e3b34f"; ctx.lineWidth = 3;
  ctx.strokeRect(x + 26, y + 9, w - 52, h - 18);
  ctx.strokeStyle = "rgba(246,232,200,0.5)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const cx = x + 70 + i * 42;
    ctx.beginPath();
    ctx.moveTo(cx, y + 18); ctx.lineTo(cx + 14, y + h / 2); ctx.lineTo(cx, y + h - 18); ctx.lineTo(cx - 14, y + h / 2);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  // Folded corner with the iron key glinting beneath, until searched.
  const c = RUG_CORNER;
  ctx.fillStyle = "#93502a";
  ctx.beginPath();
  ctx.moveTo(c.x + 6, c.y + c.h - 6); ctx.lineTo(c.x + 96, c.y + 8); ctx.lineTo(c.x + 112, c.y + c.h - 4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e3b34f"; ctx.lineWidth = 2.4; ctx.stroke();
  if (!state.rugSearched) {
    const tw = 0.55 + 0.45 * Math.sin(now / 260);
    glowPool(ctx, c.x + 44, c.y + 44, 42, "rgba(255,230,160,0.9)", 0.5 * tw);
    drawKeyIcon(ctx, c.x + 44, c.y + 44, 0.62, "#d7dbe2", "#6a707c");
    text(ctx, "✦", c.x + 74, c.y + 22, 22, `rgba(255,240,190,${tw})`);
  }
}

function paintDesk(ctx, state, now) {
  const { x, y, w, h } = DESK;
  // Legs + body
  woodPanel(ctx, x + 14, y + 66, w - 28, h - 66, "#54381f", "#2e1d11", 33);
  ctx.fillStyle = "#2e1d11";
  ctx.fillRect(x + 24, y + h - 26, 20, 30); ctx.fillRect(x + w - 44, y + h - 26, 20, 30);
  // Desktop
  woodPanel(ctx, x, y + 44, w, 30, "#7a5636", "#453014", 35);
  ctx.fillStyle = "rgba(255,226,170,0.20)"; ctx.fillRect(x, y + 44, w, 5);
  // Drawer front (the iron key's lock)
  const d = DRAWER;
  const slide = state.drawerOpen ? 26 : 0;
  woodPanel(ctx, d.x, d.y + slide * 0.35, d.w, d.h, state.drawerOpen ? "#6b4a2c" : "#5f4023", "#33200f", 37);
  ctx.strokeStyle = "#241407"; ctx.lineWidth = 3;
  ctx.strokeRect(d.x + 9, d.y + 9 + slide * 0.35, d.w - 18, d.h - 18);
  brassPlate(ctx, d.x + d.w / 2 - 34, d.y + 30 + slide * 0.35, 68, 34, 8);
  ctx.fillStyle = "#241407";
  ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 43 + slide * 0.35, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(d.x + d.w / 2 - 3, d.y + 43 + slide * 0.35, 6, 12);
  text(ctx, state.drawerOpen ? "DRAWER OPEN" : "DRAWER", d.x + d.w / 2, d.y + d.h - 16 + slide * 0.35, 15, "#f6e8c8");
  if (state.drawerOpen) {
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(d.x + 12, d.y - 4, d.w - 24, 16);
  }
  // Left cabinet door with gear motif
  ctx.strokeStyle = "#241407"; ctx.lineWidth = 3;
  ctx.strokeRect(x + 34, y + 92, 104, 100);
  ctx.strokeStyle = "rgba(227,179,79,0.55)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 86, y + 142, 26, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + 86 + Math.cos(a) * 26, y + 142 + Math.sin(a) * 26);
    ctx.lineTo(x + 86 + Math.cos(a) * 35, y + 142 + Math.sin(a) * 35);
    ctx.stroke();
  }
  // Lamp with warm pool
  const lx = x + 74, ly = y + 44;
  glowPool(ctx, lx + 26, ly - 66, 210, "rgba(255,196,96,0.85)", 0.5);
  ctx.strokeStyle = "#33200f"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 8, ly - 62); ctx.lineTo(lx + 30, ly - 84); ctx.stroke();
  ctx.fillStyle = grad(ctx, lx, ly - 118, lx, ly - 70, [[0, "#2e7d6b"], [1, "#17584c"]]);
  ctx.beginPath();
  ctx.moveTo(lx + 2, ly - 70); ctx.lineTo(lx + 58, ly - 70); ctx.lineTo(lx + 44, ly - 112); ctx.lineTo(lx + 16, ly - 112);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe9b0";
  ctx.beginPath(); ctx.ellipse(lx + 30, ly - 70, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Desk clutter: gears, teapot, papers, magnifier, tools
  paintGear(ctx, x + 196, y + 30, 24, now / 4000);
  paintGear(ctx, x + 238, y + 36, 16, -now / 3000);
  ctx.fillStyle = "#f6e8c8";
  ctx.save(); ctx.translate(x + 300, y + 32); ctx.rotate(-0.06); ctx.fillRect(-42, -13, 84, 26); ctx.restore();
  ctx.strokeStyle = "rgba(70,50,30,0.7)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 268, y + 24 + i * 8); ctx.lineTo(x + 330, y + 22 + i * 8); ctx.stroke(); }
  ctx.fillStyle = "#206b6b";
  ctx.beginPath(); ctx.ellipse(x + 356, y + 26, 27, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 380, y + 20); ctx.lineTo(x + 398, y + 8); ctx.lineTo(x + 384, y + 30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#17584c"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x + 330, y + 24, 13, Math.PI * 0.6, Math.PI * 1.55); ctx.stroke();
  ctx.fillStyle = "#e3b34f";
  ctx.beginPath(); ctx.arc(x + 356, y + 6, 6, 0, Math.PI * 2); ctx.fill();
}

export function paintGear(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = "#c99b45";
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ctx.rect(Math.cos(a) * r - 4, Math.sin(a) * r - 4, 8, 8);
  }
  ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a5c1c";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f6e8c8";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Dressing that makes the room authored rather than assembled: damask
// wallpaper, framed gear studies, a board of spare keys, a sleeping
// cat on the rug, a plant, an hourglass, the maker's sign.
export function paintDressing(ctx, state, now) {
  ctx.save();
  ctx.strokeStyle = "rgba(246,232,200,0.055)";
  ctx.lineWidth = 1.6;
  for (let y = 96; y < 540; y += 44) {
    for (let x = 24; x < 840; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, y - 13); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 13); ctx.lineTo(x - 13, y);
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  // Framed gear studies above the desk gap
  for (const [fx, seed] of [[486, 0.4], [566, 1.2], [646, 2.1]]) {
    ctx.fillStyle = "#2a1c0e"; ctx.fillRect(fx, 414, 62, 34);
    ctx.strokeStyle = "#c99b45"; ctx.lineWidth = 2.4; ctx.strokeRect(fx, 414, 62, 34);
    paintGear(ctx, fx + 31, 431, 12, seed);
  }
  // Maker's sign
  brassPlate(ctx, 726, 412, 104, 36, 7);
  text(ctx, "VANE & SON", 778, 426, 15, "#4a2f08");
  text(ctx, "EST. 1897", 778, 441, 11, "#6e4a12");
  // Hourglass on the desk
  const hx = 452, hy = 496;
  ctx.fillStyle = "#6b4a2c"; ctx.fillRect(hx - 15, hy - 44, 30, 6); ctx.fillRect(hx - 15, hy + 2, 30, 6);
  ctx.fillStyle = "rgba(220,240,255,0.35)";
  ctx.beginPath(); ctx.moveTo(hx - 12, hy - 38); ctx.lineTo(hx + 12, hy - 38); ctx.lineTo(hx, hy - 16); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - 12, hy + 2); ctx.lineTo(hx + 12, hy + 2); ctx.lineTo(hx, hy - 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e3b34f";
  ctx.beginPath(); ctx.moveTo(hx - 8, hy + 2); ctx.lineTo(hx + 8, hy + 2); ctx.lineTo(hx, hy - 8); ctx.closePath(); ctx.fill();
  // Plant by the window
  ctx.fillStyle = "#8a4a24";
  ctx.beginPath(); ctx.moveTo(292, 414); ctx.lineTo(330, 414); ctx.lineTo(324, 440); ctx.lineTo(298, 440); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2e7d4f"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    ctx.beginPath(); ctx.moveTo(311, 414);
    ctx.quadraticCurveTo(311 + Math.cos(a) * 26, 414 + Math.sin(a) * 34, 311 + Math.cos(a) * 40, 414 + Math.sin(a) * 54 + 10);
    ctx.stroke();
  }
}
